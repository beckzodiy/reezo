import { getRequestContext } from "@cloudflare/next-on-pages";
import { getAi } from "./ai";
import { findStickers, sendMessage, type Message } from "./botApi";
import { findBand, LISTENING_BANDS, READING_BANDS, toOverallBand, toSpeakingBand, toWritingBand } from "./bands";
import type { User } from "./db";
import { hear, judgeSpeaking, judgeWriting, MOST_VOICES, type Heard, type Voice } from "./examiner";
import {
  ANSWER_LENGTH,
  BAN_DAYS,
  BEAT_MS,
  canTakeMock,
  countRight,
  findPhase,
  getPhases,
  hasOpenMock,
  HIGHEST_BAND,
  LATE_MS,
  MOCK_FRIENDS,
  MOST_AWAY_MS,
  NOTE_LENGTH,
  SPEAK_MOST_MS,
  SPEAK_WITHIN_DAYS,
  SPEAKING_CRITERIA,
  START_IN_MS,
  TASK_LENGTH,
  VOICE_KEPT_DAYS,
  WRITING_CRITERIA,
  type Listening,
  type MockAnswers,
  type MockAttempt,
  type MockGroup,
  type MockPaper,
  type MockPulse,
  type MockResult,
  type MockState,
  type MockWork,
  type Reading,
  type Speaking,
  type SpeakingMarks,
  type SpeakingPaper,
  type SpeakingWork,
  type Writing,
  type WritingMarks,
  type WritingWork,
} from "./mock";
import { tellIeltsStudent } from "./ielts/bot";
import { countTickets, useTicket } from "./ielts/extras";
import { countWork, saveMockBand } from "./ielts/progress";
import { getPremiumUntil } from "./payments";
import { IS_REACHABLE, writeTo } from "./reach";
import { countFriends } from "./referralStore";
import { isNight } from "./time";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Listening and Reading together */
const QUESTIONS = 80;

function d1() {
  return getRequestContext().env.DB;
}

export const NO_MOCK = "Bunday imtihon topilmadi";
export const isStaff = (user: User) => user.role !== "student";

interface Row {
  id: string;
  userId: string;
  testId: number;
  number: number;
  isTrial: number;
  status: "running" | "waiting" | "speaking" | "marking" | "done" | "left";
  startedAt: number;
  pageId: string;
  seenAt: number;
  awayMs: number;
  answers: string;
  task1: string;
  task2: string;
  rights: string | null;
  speakUntil: number | null;
  speakAt: number | null;
  spoken: number;
  writingMarks: string | null;
  speakingMarks: string | null;
  heard: string;
  tries: number;
  triedAt: number | null;
  leftAt: number | null;
  isForgiven: number;
}

// ─── The tests ───

interface TestFacts {
  id: number;
  audio: string[];
  audioSeconds: number;
  speakingAudio: string;
}
const FACTS = `SELECT id, listening ->> '$.audio' AS audio, listening ->> '$.seconds' AS audioSeconds, speaking ->> '$.audio' AS speakingAudio
  FROM mock_tests`;
type FactsRow = Omit<TestFacts, "audio"> & { audio: string };
const toFacts = (row: FactsRow): TestFacts => ({ ...row, audio: JSON.parse(row.audio) });

async function getFacts(testId: number): Promise<TestFacts> {
  return toFacts((await d1().prepare(`${FACTS} WHERE id = ?`).bind(testId).first<FactsRow>())!);
}

/** What nobody has taken yet comes first. A test that was finished does not come again, unless it is only a trial */
async function findNextTest(user: User): Promise<TestFacts | null> {
  const row = await d1()
    .prepare(
      `${FACTS} t WHERE isOpen = 1
         AND (?2 OR NOT EXISTS (SELECT 1 FROM mock_attempts WHERE userId = ?1 AND testId = t.id AND isTrial = 0 AND status <> 'left'))
       ORDER BY (SELECT count(*) FROM mock_attempts WHERE userId = ?1 AND testId = t.id), id LIMIT 1`
    )
    .bind(user.id, +isStaff(user))
    .first<FactsRow>();
  return row && toFacts(row);
}

type Content = { listening: Listening; reading: Reading; writing: Writing; speaking: Speaking };
async function load<Name extends keyof Content>(testId: number, ...names: Name[]): Promise<{ secret: string } & Pick<Content, Name>> {
  const row = await d1()
    .prepare(`SELECT secret, ${names.join(", ")} FROM mock_tests WHERE id = ?`)
    .bind(testId)
    .first<{ secret: string } & Record<Name, string>>();
  const content = Object.fromEntries(names.map((name) => [name, JSON.parse(row![name])]));
  return { secret: row!.secret, ...(content as Pick<Content, Name>) };
}

/** The right answers stay on the server */
const hideAnswers = <T extends { groups: MockGroup[] }>(parts: T[]): T[] =>
  parts.map((part) => ({ ...part, groups: part.groups.map((group) => ({ ...group, items: group.items.map(({ answer: _, ...item }) => item) })) }));

// ─── An attempt ───

const find = (userId: string, id: string) =>
  d1().prepare("SELECT * FROM mock_attempts WHERE id = ? AND userId = ?").bind(id, userId).first<Row>();

/** Changes a row only if it is still as it was read, so that two requests at once can't both do it. Returns the new one */
async function change(row: Row, set: string, ...values: (string | number | null)[]): Promise<Row> {
  const changed = await d1()
    .prepare(`UPDATE mock_attempts SET ${set} WHERE id = ? AND status = ? RETURNING *`)
    .bind(...values, row.id, row.status)
    .first<Row>();
  return changed ?? (await find(row.userId, row.id))!;
}

async function leave(row: Row, at: number): Promise<Row> {
  await d1().prepare("DELETE FROM mock_voices WHERE attemptId = ?").bind(row.id).run();
  return change(row, "status = 'left', leftAt = ?", at);
}

/** Listening, Reading and Writing are over: the first two are marked at once */
async function finishPapers(row: Row, now: number): Promise<Row> {
  const { listening, reading } = await load(row.testId, "listening", "reading");
  const answers: MockAnswers = JSON.parse(row.answers);
  const rights = { listening: countRight(listening.parts, answers, "L"), reading: countRight(reading.passages, answers, "R") };
  const waiting = await change(row, "status = 'waiting', rights = ?, speakUntil = ?", JSON.stringify(rights), now + SPEAK_WITHIN_DAYS * DAY_MS);
  // For the streak and the league in ELEVEL. The exam itself does not depend on it
  if (!row.isTrial) await countPapers(row, rights, now).catch((error) => console.error("Mock XP error:", error));
  return waiting;
}

async function countPapers(row: Row, rights: { listening: number[]; reading: number[] }, now: number) {
  const right = [...rights.listening, ...rights.reading].reduce((all, n) => all + n, 0);
  const seconds = (now - row.startedAt) / 1000;
  await countWork(row.userId, { id: `mock-${row.id}`, skill: "mock", item: `test-${row.testId}`, part: right / QUESTIONS, seconds, right, total: QUESTIONS });
}

/** Brings an attempt up to date: whose time is over, and who has gone away */
async function settle(row: Row, facts: TestFacts, now: number): Promise<Row> {
  if (row.status === "waiting" && now > row.speakUntil!) return closeMissed(row);
  if (row.status !== "running" && row.status !== "speaking") return row;
  const isSpeaking = row.status === "speaking";
  const endsAt = isSpeaking ? row.speakAt! + SPEAK_MOST_MS : getPhases(row.startedAt, facts.audioSeconds).slice(-1)[0].endsAt;
  if (now <= endsAt) return row;
  // The page was there until the end, and only its last word is missing
  if (!isSpeaking && row.seenAt >= endsAt - BEAT_MS * 2) return finishPapers(row, now);
  return now > endsAt + LATE_MS ? leave(row, row.seenAt) : row;
}

/** Nobody came to Speaking. There is no band for all of it then, as in the real exam */
async function closeMissed(row: Row): Promise<Row> {
  const closed = await change(row, "status = 'marking'");
  return closeIfMarked(closed);
}

/** How long the page has been silent beyond what is normal */
const getGap = (row: Row, now: number) => Math.max(0, now - row.seenAt - BEAT_MS);

function toAttempt(row: Row, facts: TestFacts): MockAttempt {
  return {
    id: row.id,
    number: row.number,
    isTrial: row.isTrial === 1,
    status: row.status as MockAttempt["status"],
    startedAt: row.startedAt,
    awayMs: row.awayMs,
    speakUntil: row.speakUntil,
    audio: facts.audio,
    audioSeconds: facts.audioSeconds,
    speakingAudio: facts.speakingAudio,
  };
}

function toResult(row: Row): MockResult {
  const rights: { listening: number[]; reading: number[] } = JSON.parse(row.rights!);
  const sum = (numbers: number[]) => numbers.reduce((all, n) => all + n, 0);
  const listening = { rights: rights.listening, band: findBand(LISTENING_BANDS, sum(rights.listening)) };
  const reading = { rights: rights.reading, band: findBand(READING_BANDS, sum(rights.reading)) };
  const written: WritingMarks | null = row.writingMarks && JSON.parse(row.writingMarks);
  const spoken: SpeakingMarks | null = row.speakingMarks && JSON.parse(row.speakingMarks);
  const writing = written && { ...written, band: toWritingBand(written.tasks) };
  const speaking = spoken ? { ...spoken, band: toSpeakingBand(spoken.marks) } : row.speakAt ? null : ("missed" as const);
  return {
    id: row.id,
    number: row.number,
    startedAt: row.startedAt,
    isTrial: row.isTrial === 1,
    isDone: row.status === "done",
    listening,
    reading,
    writing,
    speaking,
    overall:
      writing && speaking && speaking !== "missed" ? toOverallBand([listening.band, reading.band, writing.band, speaking.band]) : null,
  };
}

// ─── What students do ───

async function getAccess(user: User) {
  const [friends, premium, tickets] = await Promise.all([countFriends(user.id), getPremiumUntil(user.id), countTickets(user.id)]);
  return { isStaff: isStaff(user), isPremium: premium !== null, friends, tickets };
}

export async function getMockState(user: User): Promise<MockState> {
  const now = Date.now();
  const [access, { results }] = await Promise.all([
    getAccess(user),
    d1().prepare("SELECT * FROM mock_attempts WHERE userId = ? ORDER BY startedAt DESC").bind(user.id).all<Row>(),
  ]);
  const rows: Row[] = [];
  let attempt: MockAttempt | null = null;
  for (let row of results) {
    if (["running", "waiting", "speaking"].includes(row.status)) {
      const facts = await getFacts(row.testId);
      row = await settle(row, facts, now);
      // Only a new page asks this, so the one with the exam is gone
      const isGone = (row.status === "running" || row.status === "speaking") && row.awayMs + getGap(row, now) > MOST_AWAY_MS;
      if (isGone) row = await leave(row, row.seenAt);
      if (["running", "waiting", "speaking"].includes(row.status)) attempt = toAttempt(row, facts);
    }
    rows.push(row);
  }
  const left = rows.filter((row) => row.status === "left" && !row.isTrial && !row.isForgiven);
  const until = left.length ? Math.max(...left.map((row) => row.leftAt!)) + BAN_DAYS[Math.min(left.length, BAN_DAYS.length) - 1] * DAY_MS : 0;
  // Who only tries it out does not have to go through Speaking before the next one
  const isFree = !attempt || (attempt.isTrial && attempt.status === "waiting");
  const next = isFree ? await findNextTest(user) : null;
  return {
    now,
    ...access,
    leaves: left.length,
    bannedUntil: until > now ? until : null,
    next: next && { audio: next.audio, audioSeconds: next.audioSeconds },
    attempt,
    results: rows.filter((row) => row.rights && ["marking", "done"].includes(row.status)).map(toResult),
  };
}

async function toPaper(row: Row, facts: TestFacts, savedAt: number): Promise<MockPaper> {
  const { secret, listening, reading, writing } = await load(row.testId, "listening", "reading", "writing");
  return {
    now: Date.now(),
    attempt: toAttempt(row, facts),
    secret,
    listening: { ...listening, parts: hideAnswers(listening.parts) },
    reading: { ...reading, passages: hideAnswers(reading.passages) },
    writing,
    answers: JSON.parse(row.answers),
    tasks: [row.task1, row.task2],
    savedAt,
  };
}

const BEGUN = "Imtihon allaqachon boshlangan. Sahifani qayta oching";

/** Returns the exam, or why it can't begin */
export async function startMock(user: User, pageId: string): Promise<MockPaper | string> {
  const now = Date.now();
  const state = await getMockState(user);
  // The ticket of an exam that is going on is used already
  if (!state.attempt && !canTakeMock(state)) return `Imtihon uchun kamida ${MOCK_FRIENDS} ta do'st taklif qiling yoki Premium oling`;
  if (state.bannedUntil) return "Imtihon siz uchun vaqtincha yopiq";
  if (state.attempt) {
    const row = (await find(user.id, state.attempt.id))!;
    if (row.status === "waiting" && row.isTrial) {
      await leave(row, now);
      return startMock(user, pageId);
    }
    // Maybe it has begun, but the answer to the first request got lost
    const isSame = row.status === "running" && row.pageId === pageId;
    return isSame ? toPaper(row, await getFacts(row.testId), now) : BEGUN;
  }
  const facts = await findNextTest(user);
  if (!facts) return "Yangi imtihon hali tayyor emas";
  const row = await d1()
    .prepare(
      `INSERT OR IGNORE INTO mock_attempts (id, userId, testId, number, isTrial, status, startedAt, pageId, seenAt)
       VALUES (lower(hex(randomblob(8))), ?1, ?2, 100000 + abs(random() % 900000), ?3, 'running', ?4, ?5, ?6) RETURNING *`
    )
    .bind(user.id, facts.id, +isStaff(user), now + START_IN_MS, pageId, now)
    .first<Row>();
  if (!row) return BEGUN;
  if (!hasOpenMock(state)) await useTicket(user.id, row.id);
  return toPaper(row, facts, now);
}

/** The page was closed and is open again. Null if it was gone for too long */
export async function returnToMock(user: User, id: string, pageId: string): Promise<MockPaper | SpeakingPaper | null> {
  const row = await find(user.id, id);
  if (!row || (row.status !== "running" && row.status !== "speaking")) return null;
  const now = Date.now();
  const facts = await getFacts(row.testId);
  const settled = await settle(row, facts, now);
  if (settled.status !== row.status) return null;
  const awayMs = row.awayMs + (row.pageId === pageId ? 0 : getGap(row, now));
  if (awayMs > MOST_AWAY_MS) {
    await leave(row, row.seenAt);
    return null;
  }
  const back = await change(row, "pageId = ?, seenAt = ?, awayMs = ?", pageId, now, awayMs);
  if (back.status === "running") return toPaper(back, facts, row.seenAt);
  return back.status === "speaking" ? toSpeakingPaper(back, facts) : null;
}

/** Only answers whose time is not over, with some patience for a slow connection */
function takeAnswers(given: unknown, row: Row, facts: TestFacts, now: number): MockAnswers {
  const phases = getPhases(row.startedAt, facts.audioSeconds);
  const isOpen = { L: now >= phases[0].startsAt && now <= phases[1].endsAt + LATE_MS, R: now >= phases[3].startsAt && now <= phases[3].endsAt + LATE_MS };
  const entries = typeof given === "object" && given !== null ? Object.entries(given) : [];
  return Object.fromEntries(
    entries
      .filter(([key, value]) => /^[LR]([1-9]|[1-3]\d|40)$/.test(key) && isOpen[key[0] as "L" | "R"] && typeof value === "string")
      .map(([key, value]) => [key, (value as string).slice(0, ANSWER_LENGTH)])
  );
}

/** The page is still there. It sends what was written since the last time, and how long the student was away from it */
export async function beatMock(user: User, id: string, body: Record<string, unknown>): Promise<MockPulse | null> {
  const row = await find(user.id, id);
  if (!row) return null;
  const now = Date.now();
  const toPulse = (r: Row): MockPulse => ({ now, status: r.status, startedAt: r.startedAt, awayMs: r.awayMs, speakUntil: r.speakUntil });
  if (row.status !== "running" && row.status !== "speaking") return toPulse(row);
  if (row.pageId !== body.pageId) return { ...toPulse(row), status: "elsewhere" };

  const awayMs = Math.max(row.awayMs, typeof body.awayMs === "number" && body.awayMs > 0 ? Math.round(body.awayMs) : 0);
  if (body.leaves === true || awayMs > MOST_AWAY_MS) return toPulse(await leave(row, now));
  if (row.status === "speaking") return toPulse(await change(row, "seenAt = ?, awayMs = ?", now, awayMs));

  const facts = await getFacts(row.testId);
  const phases = getPhases(row.startedAt, facts.audioSeconds);
  const phase = findPhase(phases, now);
  const writing = phases[5];
  const tasks = Array.isArray(body.tasks) && now >= writing.startsAt && now <= writing.endsAt + LATE_MS ? body.tasks : [];
  const [task1, task2] = [0, 1].map((i) => (typeof tasks[i] === "string" ? (tasks[i] as string).slice(0, TASK_LENGTH) : null));
  // The page between two parts can be left early. Everything else runs by the clock, except for somebody who only looks
  const skips = phase && body.skip === phase.index && (phase.kind === "intro" || row.isTrial === 1);
  const saved = await change(
    row,
    `seenAt = ?, awayMs = ?, answers = json_patch(answers, ?), task1 = coalesce(?, task1), task2 = coalesce(?, task2), startedAt = startedAt - ?`,
    now,
    awayMs,
    JSON.stringify(takeAnswers(body.answers, row, facts, now)),
    task1,
    task2,
    skips ? phase.endsAt - now : 0
  );
  const isOver = saved.status === "running" && !findPhase(getPhases(saved.startedAt, facts.audioSeconds), now);
  return toPulse(isOver ? await finishPapers(saved, now) : saved);
}

// ─── Speaking ───

async function toSpeakingPaper(row: Row, facts: TestFacts): Promise<SpeakingPaper> {
  const { secret, speaking } = await load(row.testId, "speaking");
  return { now: Date.now(), attempt: toAttempt(row, facts), secret, speaking, spoken: row.spoken };
}

export async function startSpeaking(user: User, id: string, pageId: string): Promise<SpeakingPaper | null> {
  const row = await find(user.id, id);
  if (!row) return null;
  const now = Date.now();
  const facts = await getFacts(row.testId);
  const settled = await settle(row, facts, now);
  if (settled.status === "speaking" && settled.pageId === pageId) return toSpeakingPaper(settled, facts); // asked twice
  if (settled.status !== "waiting") return null;
  const speaking = await change(settled, "status = 'speaking', speakAt = ?1, seenAt = ?1, pageId = ?2, awayMs = 0", now, pageId);
  return speaking.status === "speaking" && speaking.pageId === pageId ? toSpeakingPaper(speaking, facts) : null;
}

/** Letters of base64 in one row. A row of D1 holds 2 MB */
const PIECE_LENGTH = 1_500_000;

/** Whether a piece of a recording looks as it should: base64, and not too long */
export const isVoice = (type: string, data: string) =>
  data !== "" && data.length <= PIECE_LENGTH && !/[^A-Za-z0-9+/=]/.test(data.slice(0, 200)) && /^audio\/[\w.+-]+(;\s*codecs=[\w."-]+)?$/.test(type);

/** Keeps a piece of an answer. Sending it twice does no harm */
export async function saveVoice(user: User, id: string, question: number, piece: number, type: string, data: string, isLast: boolean) {
  const row = await find(user.id, id);
  if (!row || row.status !== "speaking" || Date.now() > row.speakAt! + SPEAK_MOST_MS + LATE_MS) return false;
  if (!isVoice(type, data)) return false;
  await d1()
    .prepare("INSERT OR REPLACE INTO mock_voices (attemptId, question, piece, type, data) VALUES (?, ?, ?, ?, ?)")
    .bind(id, question, piece, type, data)
    .run();
  if (isLast) await change(row, "spoken = max(spoken, ?), seenAt = ?", question + 1, Date.now());
  return true;
}

/** All answers have arrived. Returns whether that is so */
export async function finishSpeaking(user: User, id: string): Promise<boolean> {
  const row = await find(user.id, id);
  if (!row) return false;
  if (row.status === "marking" || row.status === "done") return true;
  if (row.status !== "speaking") return false;
  const { speaking } = await load(row.testId, "speaking");
  // Whoever has said nothing to a question sends an empty recording, so none may be missing
  if (row.spoken < speaking.parts.reduce((sum, { questions }) => sum + questions.length, 0)) return false;
  await change(row, "status = 'marking'");
  return true;
}

// ─── Marking ───

/** Writing can be marked as soon as it is written, even if Speaking comes days later */
const NEEDS_WRITING = "status IN ('waiting', 'speaking', 'marking') AND writingMarks IS NULL";
const NEEDS_SPEAKING = "status = 'marking' AND speakAt IS NOT NULL AND speakingMarks IS NULL";

/** The AI marks one paper after another when the timer calls. If it fails, it tries again an hour later: it may have been
    out of order, or used up what Cloudflare gives for a day */
const TRY_AGAIN_MS = 60 * 60_000;
/** More than a day. After that teachers and admins have to mark the paper */
const MOST_TRIES = 30;
/** Answers that are written down in one call. Each is a request, and Cloudflare allows 50 */
const HEARD_AT_ONCE = 3;

export const loadVoices = async (id: string, questions: number[]): Promise<Voice[]> => {
  const { results } = await d1()
    .prepare(`SELECT question, type, data FROM mock_voices WHERE attemptId = ? AND question IN (${questions.map(() => "?").join()}) ORDER BY question, piece`)
    .bind(id, ...questions)
    .all<Voice & { question: number }>();
  return questions.map((question) => {
    const pieces = results.filter((piece) => piece.question === question);
    return { type: pieces[0]?.type ?? "", data: pieces.map(({ data }) => data).join("") };
  });
};

export const SILENT: Heard = { text: "", seconds: 0, pauses: 0 };
/** A phone whose microphone has failed sends a few letters, see sendVoice() */
export const NO_SOUND = 100;

/** Writes down the next answers. When all are there, it marks them. Returns null until then */
async function markSpeaking(row: Row): Promise<SpeakingMarks | null> {
  const { speaking } = await load(row.testId, "speaking");
  const questions = speaking.parts.flatMap((part) => part.questions);
  const heard: Heard[] = JSON.parse(row.heard);
  if (heard.length < questions.length) {
    const next = questions.map((_, i) => i).slice(heard.length, heard.length + HEARD_AT_ONCE);
    const voices = await loadVoices(row.id, next);
    const more = await Promise.all(voices.map((voice) => (voice.data.length > NO_SOUND ? hear(getAi(), voice) : SILENT)));
    await change(row, "heard = ?", JSON.stringify([...heard, ...more]));
    return null;
  }
  let at = 0;
  const parts = speaking.parts.map(({ title, questions }) => ({ title, answers: questions.map(({ text }) => ({ question: text, heard: heard[at++] })) }));
  const longest = heard
    .map(({ seconds }, question) => ({ question, seconds }))
    .filter(({ seconds }) => seconds > 0)
    .sort((a, b) => b.seconds - a.seconds)
    .slice(0, MOST_VOICES);
  const voices = longest.length ? await loadVoices(row.id, longest.map(({ question }) => question)) : [];
  return judgeSpeaking(getAi(), parts, voices);
}

/** The next step of marking. Returns false if there is nothing to do */
async function markNext(now: number): Promise<boolean> {
  // Taken by one call only, even if two timers ring at once
  const row = await d1()
    .prepare(
      `UPDATE mock_attempts SET tries = tries + 1, triedAt = ?1 WHERE id = (
         SELECT id FROM mock_attempts WHERE ((${NEEDS_WRITING}) OR (${NEEDS_SPEAKING})) AND tries < ${MOST_TRIES} AND (triedAt IS NULL OR triedAt < ?1 - ${TRY_AGAIN_MS})
         ORDER BY isTrial, triedAt, startedAt LIMIT 1) RETURNING *`
    )
    .bind(now)
    .first<Row>();
  if (!row) return false;
  const kind = row.writingMarks === null ? "writing" : "speaking";
  try {
    const marks = kind === "writing" ? await judgeWriting(getAi(), (await load(row.testId, "writing")).writing.tasks, [row.task1, row.task2]) : await markSpeaking(row);
    if (marks) await saveMarks(row.id, kind, marks, BY_AI);
    await d1().prepare("UPDATE mock_attempts SET tries = 0, triedAt = NULL WHERE id = ?").bind(row.id).run();
  } catch (error) {
    console.error(`Mock ${row.number}, ${kind}, try ${row.tries}:`, error);
    if (row.tries >= MOST_TRIES) tellExaminers(row, kind === "writing" ? "Writing" : "Speaking");
  }
  return true;
}

// ─── What examiners do: only what the AI could not mark ───

const WORK = "id, number, isTrial";
const IS_FOR_PEOPLE = `tries >= ${MOST_TRIES}`;
/** Nobody marks an own exam. Only for a trial it is allowed, to see how marking works */
const IS_FOREIGN = "(userId <> ?1 OR isTrial = 1)";

type WorkRow = Omit<MockWork, "isTrial"> & { isTrial: number };

/** The ones that have waited longest come first */
export async function listWorks(examinerId: string): Promise<MockWork[]> {
  const { results } = await d1()
    .prepare(
      `SELECT ${WORK}, speakUntil - ${SPEAK_WITHIN_DAYS * DAY_MS} AS at, 'writing' AS kind FROM mock_attempts WHERE ${NEEDS_WRITING} AND ${IS_FOR_PEOPLE} AND ${IS_FOREIGN}
       UNION ALL SELECT ${WORK}, speakAt, 'speaking' FROM mock_attempts WHERE ${NEEDS_SPEAKING} AND writingMarks IS NOT NULL AND ${IS_FOR_PEOPLE} AND ${IS_FOREIGN}
       ORDER BY isTrial, at LIMIT 100`
    )
    .bind(examinerId)
    .all<WorkRow>();
  return results.map((work) => ({ ...work, isTrial: work.isTrial === 1 }));
}

const findWork = (examinerId: string, id: string, kind: MockWork["kind"]) =>
  d1()
    .prepare(`SELECT * FROM mock_attempts WHERE id = ?2 AND ${IS_FOR_PEOPLE} AND ${IS_FOREIGN} AND ${kind === "writing" ? NEEDS_WRITING : NEEDS_SPEAKING}`)
    .bind(examinerId, id)
    .first<Row>();

/** Null if it is marked already */
export async function getWork(examinerId: string, id: string, kind: MockWork["kind"]): Promise<WritingWork | SpeakingWork | null> {
  const row = await findWork(examinerId, id, kind);
  if (!row) return null;
  const work = { id, number: row.number, isTrial: row.isTrial === 1 };
  if (kind === "writing") {
    const { writing } = await load(row.testId, "writing");
    return { ...work, kind, at: row.speakUntil! - SPEAK_WITHIN_DAYS * DAY_MS, tasks: writing.tasks, texts: [row.task1, row.task2] };
  }
  const { speaking } = await load(row.testId, "speaking");
  return { ...work, kind, at: row.speakAt!, parts: speaking.parts };
}

/** The pieces of one answer. Only while it has to be marked */
export async function getVoice(examinerId: string, id: string, question: number): Promise<{ type: string; pieces: string[] } | null> {
  if (!(await findWork(examinerId, id, "speaking"))) return null;
  const { results } = await d1()
    .prepare("SELECT type, data FROM mock_voices WHERE attemptId = ? AND question = ? ORDER BY piece")
    .bind(id, question)
    .all<{ type: string; data: string }>();
  return results.length ? { type: results[0].type, pieces: results.map(({ data }) => data) } : null;
}

const isMarks = (marks: unknown, count: number): marks is number[] =>
  Array.isArray(marks) && marks.length === count && marks.every((mark) => Number.isInteger(mark) && mark >= 0 && mark <= HIGHEST_BAND);

/** Saves the marks. Returns false if they are not complete, or if somebody else was faster */
export async function markWork(examinerId: string, id: string, kind: MockWork["kind"], body: Record<string, unknown>): Promise<boolean> {
  const note = typeof body.note === "string" ? body.note.trim().slice(0, NOTE_LENGTH) : "";
  let marks: WritingMarks | SpeakingMarks;
  if (kind === "writing") {
    const tasks = body.tasks;
    if (!Array.isArray(tasks) || tasks.length !== 2 || !tasks.every((task) => isMarks(task, WRITING_CRITERIA.length))) return false;
    marks = { tasks, note };
  } else {
    if (!isMarks(body.marks, SPEAKING_CRITERIA.length)) return false;
    marks = { marks: body.marks, note };
  }
  return (await findWork(examinerId, id, kind)) !== null && saveMarks(id, kind, marks, examinerId);
}

const BY_AI = "ai";

/** Returns false if there are marks already */
async function saveMarks(id: string, kind: MockWork["kind"], marks: WritingMarks | SpeakingMarks, by: string): Promise<boolean> {
  // The AI goes on with the next paper, even if this one was too much for it
  const row = await d1()
    .prepare(`UPDATE mock_attempts SET ${kind}Marks = ?1, ${kind}By = ?2, tries = 0, triedAt = NULL WHERE id = ?3 AND ${kind}Marks IS NULL RETURNING *`)
    .bind(JSON.stringify(marks), by, id)
    .first<Row>();
  if (row) await closeIfMarked(row);
  return row !== null;
}

/** When the last mark is there, the student gets to know it */
async function closeIfMarked(row: Row): Promise<Row> {
  if (row.status !== "marking" || !row.writingMarks || (row.speakAt && !row.speakingMarks)) return row;
  const done = await change(row, "status = 'done', doneAt = ?", Date.now());
  if (done.status !== "done") return done;
  const { overall } = toResult(done);
  if (overall !== null && !done.isTrial) await saveMockBand(done.userId, overall);
  tellResult(done.userId, {
    sticker: "love",
    text: `IELTS mock imtihoningiz natijasi tayyor 📄\n\n${overall === null ? "Speaking topshirilmagani uchun umumiy ball chiqmadi, qolgan ballaringiz ilovada." : `Umumiy ball: ${overall.toFixed(1)}. Har bir bo'lim balli va izohlar ilovada.`}`,
    button: "Natijani ko'rish",
    page: "mock",
  });
  return done;
}

// ─── Messages ───

/** The bot writes after the answer has gone out, and nothing is lost if that fails */
function tell(userIds: string[], message: Message) {
  const write = async () => {
    const stickers = await findStickers().catch(() => ({}));
    for (const id of userIds) {
      if (!id.startsWith("tg-")) continue;
      await writeTo(id, (chat) => sendMessage(chat, message, stickers, isNight())).catch((error) => console.error("Mock message error:", error));
    }
  };
  getRequestContext().ctx.waitUntil(write());
}

/** The bot of the IELTS app writes to those who use it, and otherwise the one of Qooduq */
function tellResult(userId: string, message: Message) {
  const write = async () => {
    const isTold = await tellIeltsStudent(userId, { text: message.text.replace(" 📄", ""), button: message.button, page: "mock" }, isNight()).catch((error) => {
      console.error("IELTS message error:", error);
      return false;
    });
    if (!isTold) tell([userId], message);
  };
  getRequestContext().ctx.waitUntil(write());
}

/** At most so many are asked. Each message is two requests, and Cloudflare allows 50 in a call */
const EXAMINERS = 10;

function tellExaminers(row: Row, part: "Writing" | "Speaking") {
  if (row.isTrial) return;
  const write = async () => {
    const { results } = await d1()
      .prepare(`SELECT id FROM users u WHERE role IN ('teacher', 'admin') AND id <> ? AND ${IS_REACHABLE} ORDER BY role DESC, id LIMIT ?`)
      .bind(row.userId, EXAMINERS)
      .all<{ id: string }>();
    tell(
      results.map(({ id }) => id),
      { sticker: "read", text: `IELTS mock: ${row.number}-nomzodning ${part} javobini AI tekshira olmadi, u sizni kutyapti 📝`, button: "Tekshirish", page: "mockWorks" }
    );
  };
  getRequestContext().ctx.waitUntil(write().catch((error) => console.error("Mock message error:", error)));
}

// ─── Admins, and the timer ───

/** Lifts the ban, and forgets what it was for. Returns false if there was none */
export async function forgiveMock(userId: string): Promise<boolean> {
  const { meta } = await d1()
    .prepare("UPDATE mock_attempts SET isForgiven = 1 WHERE userId = ? AND status = 'left' AND isForgiven = 0 AND isTrial = 0")
    .bind(userId)
    .run();
  return meta.changes > 0;
}

/** For the page of an account: how often the student has left, and until when that bans */
export async function getMockBan(userId: string): Promise<{ leaves: number; until: number } | null> {
  const row = await d1()
    .prepare("SELECT count(*) AS leaves, max(leftAt) AS leftAt FROM mock_attempts WHERE userId = ? AND status = 'left' AND isForgiven = 0 AND isTrial = 0")
    .bind(userId)
    .first<{ leaves: number; leftAt: number | null }>();
  if (!row?.leftAt) return null;
  return { leaves: row.leaves, until: row.leftAt + BAN_DAYS[Math.min(row.leaves, BAN_DAYS.length) - 1] * DAY_MS };
}

const AT_ONCE = 5;

/** Closes what nobody has come back to, deletes voices that nobody needs any more, and marks. Returns whether there is more */
export async function lookAfterMocks(): Promise<boolean> {
  const now = Date.now();
  const { results } = await d1()
    .prepare(
      `SELECT a.*, t.listening ->> '$.seconds' AS audioSeconds FROM mock_attempts a JOIN mock_tests t ON t.id = a.testId
       WHERE (a.status = 'waiting' AND a.speakUntil < ?1) OR (a.status = 'speaking' AND a.speakAt < ?1 - ${SPEAK_MOST_MS + LATE_MS})
          OR (a.status = 'running' AND a.startedAt < ?1 - (t.listening ->> '$.seconds') * 1000 - ${3 * 60 * 60_000}) LIMIT ${AT_ONCE}`
    )
    .bind(now)
    .all<Row & { audioSeconds: number }>();
  for (const { audioSeconds, ...row } of results) await settle(row, { id: row.testId, audio: [], audioSeconds, speakingAudio: "" }, now);
  await d1()
    .prepare("DELETE FROM mock_voices WHERE attemptId IN (SELECT id FROM mock_attempts WHERE status = 'done' AND doneAt < ?)")
    .bind(now - VOICE_KEPT_DAYS * DAY_MS)
    .run();
  return results.length === AT_ONCE || markNext(now);
}
