import { getRequestContext } from "@cloudflare/next-on-pages";
import { getAi } from "../ai";
import { toSpeakingBand } from "../bands";
import { PHOTO_URL, type User } from "../db";
import { hear, judgeOneTask, judgeSpeaking, PRACTICE_PANEL, type Heard } from "../examiner";
import { ANSWER_LENGTH, countRight, countWritten, TASK_LENGTH, type SpeakingQuestion } from "../mock";
import { getMockState, isStaff, isVoice, loadVoices, NO_SOUND, SILENT } from "../mockStore";
import { getPremiumUntil } from "../payments";
import { toFirstName } from "../profile";
import {
  ALL_CHECKS,
  FREE_CHECKS,
  FREE_DAYS,
  HIGHEST_TARGET,
  LEAST_WORDS,
  LOWEST_TARGET,
  PREMIUM_CHECKS,
  toPartBand,
  type CheckedWork,
  type Gain,
  type IeltsResult,
  type IeltsState,
  type NoChecks,
  type Skill,
  type StillMarking,
} from ".";
import { getIeltsLink } from "./bot";
import { listCertificates } from "./certificates";
import { PAPERS } from "./content";
import { countWork, getProgress } from "./progress";
import TALKS from "./speaking.json";
import { describeChart, WRITING_TASKS } from "./writing";

const DAY_MS = 24 * 60 * 60_000;
/** The AI needs a minute at most. After this it has failed */
const MARKING_MS = 5 * 60_000;
/** A talk takes about ten minutes. What nobody has finished after this is forgotten */
const OPEN_MS = 60 * 60_000;
const SHOWN_RESULTS = 60;

function d1() {
  return getRequestContext().env.DB;
}

// ─── The student ───

/** Somebody opens the app */
export async function enterIelts(userId: string, hasChat: boolean) {
  await d1()
    .prepare(
      `INSERT INTO ielts_students (userId, hasChat, createdAt) VALUES (?1, ?2, ?3)
       ON CONFLICT(userId) DO UPDATE SET hasChat = 1 WHERE excluded.hasChat = 1 AND hasChat = 0`
    )
    .bind(userId, +hasChat, Date.now())
    .run();
}

const isTarget = (target: unknown): target is number =>
  typeof target === "number" && target >= LOWEST_TARGET && target <= HIGHEST_TARGET && Number.isInteger(target * 2);
const isDay = (day: unknown): day is string => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day));

/** Returns false if something is wrong with it */
export async function saveGoal(userId: string, { target, examDay }: Record<string, unknown>): Promise<boolean> {
  if (!isTarget(target) || (examDay !== null && !isDay(examDay))) return false;
  await d1().prepare("UPDATE ielts_students SET target = ?, examDay = ? WHERE userId = ?").bind(target, examDay, userId).run();
  return true;
}

// ─── What the AI may still do ───

const COUNTED = `skill IN ('writing', 'speaking') AND (status = 'done' OR createdAt > ?1 - ${MARKING_MS})`;
/** The "neurons" of Cloudflare are counted by days of UTC */
const startOfDay = (now: number) => now - (now % DAY_MS);

async function getChecks(user: User, isPremium: boolean): Promise<IeltsState["checks"]> {
  const now = Date.now();
  const isLarge = isPremium || isStaff(user);
  const row = await d1()
    .prepare(
      `SELECT (SELECT count(*) FROM ielts_results WHERE userId = ?2 AND createdAt >= ?3 AND ${COUNTED}) AS own,
              (SELECT count(*) FROM ielts_results WHERE createdAt >= ?4 AND ${COUNTED}) AS everybody`
    )
    .bind(now, user.id, isLarge ? startOfDay(now) : now - FREE_DAYS * DAY_MS, startOfDay(now))
    .first<{ own: number; everybody: number }>();
  const left = Math.max(0, (isLarge ? PREMIUM_CHECKS : FREE_CHECKS) - row!.own);
  const none: NoChecks = left === 0 ? "own" : row!.everybody >= ALL_CHECKS ? "all" : null;
  return { left, none };
}

const NO_CHECKS = {
  own: { premium: "Bugungi tekshiruvlaringiz tugadi. Ertaga davom eting.", free: "Bepul tekshiruv ishlatilgan. Premium bilan har kuni tekshiriladi." },
  all: "AI bugun juda band edi va limiti tugadi. Soat 05:00 dan keyin urinib ko'ring.",
};

/** Null if there is something left, or what to tell the student */
async function refuseCheck(user: User): Promise<string | null> {
  const isPremium = (await getPremiumUntil(user.id)) !== null;
  const { none } = await getChecks(user, isPremium);
  return none && (none === "all" ? NO_CHECKS.all : NO_CHECKS.own[isPremium || isStaff(user) ? "premium" : "free"]);
}

// ─── Results ───

interface Row {
  id: string;
  userId: string;
  skill: Skill;
  item: string;
  status: "open" | "marking" | "done";
  band: number | null;
  detail: string;
  createdAt: number;
}

export async function getIeltsState(user: User): Promise<IeltsState> {
  const premium = getPremiumUntil(user.id);
  const [mock, premiumUntil, link, student, results, certificates, progress] = await Promise.all([
    getMockState(user),
    premium,
    getIeltsLink(user.id),
    d1()
      .prepare(`SELECT s.target, s.examDay, s.reminds, ${PHOTO_URL} AS photoUrl FROM users u LEFT JOIN ielts_students s ON s.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id WHERE u.id = ?`)
      .bind(user.id)
      .first<{ target: number | null; examDay: string | null; reminds: number | null; photoUrl: string | null }>(),
    d1()
      .prepare(
        `SELECT id, skill, item, band, detail ->> '$.right' AS "right", detail ->> '$.total' AS total, createdAt FROM ielts_results
         WHERE userId = ? AND status = 'done' ORDER BY createdAt DESC LIMIT ${SHOWN_RESULTS}`
      )
      .bind(user.id)
      .all<IeltsResult>(),
    listCertificates(user.id),
    premium.then((until) => getProgress(user.id, until !== null)),
  ]);
  return {
    name: user.name.trim() || toFirstName(user.name),
    target: student?.target ?? null,
    examDay: student?.examDay ?? null,
    premiumUntil,
    link,
    checks: await getChecks(user, premiumUntil !== null),
    results: results.results,
    mock,
    photoUrl: student?.photoUrl ?? null,
    reminds: student?.reminds !== 0,
    progress,
    certificates,
  };
}

/** So much of a part has to be answered before it counts for XP and the streak */
const LEAST_ANSWERED = 0.5;
/** What the phone says about the time, if that can be true */
const toSeconds = (seconds: unknown) => (typeof seconds === "number" && seconds > 0 ? seconds : 0);

/** Marks a part of Listening or a text of Reading. `answers` stand in the order of the questions. The same id counts once */
export async function saveResult(user: User, { requestId, skill, item, answers, seconds }: Record<string, unknown>): Promise<{ result: IeltsResult; gain: Gain | null } | null> {
  if (skill !== "listening" && skill !== "reading") return null;
  const paper = PAPERS[skill].find(({ id }) => id === item);
  if (!paper || typeof requestId !== "string" || !/^[\w-]{8,64}$/.test(requestId) || !Array.isArray(answers) || answers.length !== paper.count) return null;
  const given = answers.map((answer) => (typeof answer === "string" ? answer.slice(0, ANSWER_LENGTH) : ""));
  const answered = given.filter((answer) => answer.trim()).length;
  if (!answered) return null;
  const letter = skill === "listening" ? "L" : "R";
  const [good] = countRight([{ groups: paper.groups }], Object.fromEntries(given.map((answer, i) => [`${letter}${i + 1}`, answer])), letter);
  const all = paper.count;
  const result = { id: `${user.id}-${requestId}`, skill, item: paper.id, band: toPartBand(skill, good, all), right: good, total: all, createdAt: Date.now() } as const;
  await d1()
    .prepare("INSERT OR IGNORE INTO ielts_results (id, userId, skill, item, status, band, detail, createdAt) VALUES (?, ?, ?, ?, 'done', ?, ?, ?)")
    .bind(result.id, user.id, skill, paper.id, result.band, JSON.stringify({ right: good, total: all }), result.createdAt)
    .run();
  const isEnough = answered >= all * LEAST_ANSWERED;
  const gain = isEnough ? await countWork(user.id, { id: result.id, skill, item: paper.id, part: good / all, seconds: toSeconds(seconds), right: good, total: all }) : null;
  return { result, gain };
}

const find = (userId: string, id: string) =>
  d1().prepare("SELECT * FROM ielts_results WHERE id = ? AND userId = ?").bind(id, userId).first<Row>();

type Detail = Pick<CheckedWork, "marks" | "note" | "text" | "answers">;

const toWork = ({ id, skill, item, band, detail, createdAt }: Row): CheckedWork => {
  const { marks, note, text, answers }: Detail = JSON.parse(detail);
  return { id, skill: skill as CheckedWork["skill"], item, band: band!, marks, note, text, answers, createdAt };
};

/** What the AI has marked, or null */
export async function getWork(userId: string, id: string): Promise<CheckedWork | null> {
  const row = await find(userId, id);
  return row?.status === "done" && (row.skill === "writing" || row.skill === "speaking") ? toWork(row) : null;
}

const HIGHEST = 9;

const finish = async (id: string, band: number, detail: Detail, seconds: number): Promise<CheckedWork> => {
  const row = (await d1()
    .prepare("UPDATE ielts_results SET status = 'done', band = ?, detail = ? WHERE id = ? RETURNING *")
    .bind(band, JSON.stringify(detail), id)
    .first<Row>())!;
  // The marks are there in any case
  const gain = await countWork(row.userId, { id, skill: row.skill, item: row.item, part: band / HIGHEST, seconds }).catch((error) => {
    console.error("IELTS XP error:", error);
    return null;
  });
  return { ...toWork(row), gain };
};

/** Lets the work go on for a while even if the student has closed the app, so that the result is there the next time */
function goOn<T>(work: Promise<T>): Promise<T> {
  getRequestContext().ctx.waitUntil(work.catch(() => {}));
  return work;
}

export const BUSY = "AI hozir javob bermadi. Birozdan keyin qayta urinib ko'ring, hech narsa yo'qolmadi.";

// ─── Writing ───

/** Returns the marks, or what to tell the student */
export async function checkWriting(user: User, { task: taskId, text, requestId, seconds }: Record<string, unknown>): Promise<CheckedWork | StillMarking | string> {
  const task = WRITING_TASKS.find(({ id }) => id === taskId);
  if (!task || typeof text !== "string" || typeof requestId !== "string" || !/^[\w-]{8,64}$/.test(requestId)) return "Noto'g'ri so'rov";
  if (countWritten(text) < LEAST_WORDS) return `Kamida ${LEAST_WORDS} so'z yozing`;
  const id = `${user.id}-${requestId}`;
  const known = await find(user.id, id);
  if (known?.status === "done") return toWork(known);
  if (known && known.createdAt > Date.now() - MARKING_MS) return { isMarking: true };
  const refusal = await refuseCheck(user);
  if (refusal) return refusal;

  const written = text.slice(0, TASK_LENGTH);
  // First, so that nobody gets more than the own share by asking twice at once
  await d1()
    .prepare("INSERT OR REPLACE INTO ielts_results (id, userId, skill, item, status, createdAt) VALUES (?, ?, 'writing', ?, 'marking', ?)")
    .bind(id, user.id, task.id, Date.now())
    .run();
  const mark = async () => {
    try {
      const paper = { text: task.text, least: task.least, minutes: task.minutes, pictureText: task.chart && describeChart(task.chart) };
      const { marks, note } = await judgeOneTask(getAi(), paper, task.index, written);
      return await finish(id, toSpeakingBand(marks), { marks, note, text: written }, toSeconds(seconds));
    } catch (error) {
      console.error("IELTS Writing:", error);
      await d1().prepare("DELETE FROM ielts_results WHERE id = ? AND status = 'marking'").bind(id).run();
      return BUSY;
    }
  };
  return goOn(mark());
}

// ─── Speaking ───

interface Talk {
  id: string;
  title: string;
  parts: { title: string; questions: SpeakingQuestion[] }[];
}
const findTalk = (id: unknown) => (TALKS as Talk[]).find((talk) => talk.id === id);

/** Begins a talk. Returns its id, or what to tell the student */
export async function openTalk(user: User, item: unknown): Promise<{ id: string } | string> {
  const talk = findTalk(item);
  if (!talk) return "Noto'g'ri so'rov";
  const db = d1();
  // Only one at a time. What was left in the middle does not count
  await db.batch([
    db.prepare("DELETE FROM mock_voices WHERE attemptId IN (SELECT id FROM ielts_results WHERE userId = ? AND status = 'open')").bind(user.id),
    db.prepare("DELETE FROM ielts_results WHERE userId = ? AND status = 'open'").bind(user.id),
  ]);
  const refusal = await refuseCheck(user);
  if (refusal) return refusal;
  const id = `talk-${crypto.randomUUID()}`;
  await db
    .prepare("INSERT INTO ielts_results (id, userId, skill, item, status, detail, createdAt) VALUES (?, ?, 'speaking', ?, 'open', '{\"heard\":{}}', ?)")
    .bind(id, user.id, talk.id, Date.now())
    .run();
  return { id };
}

const listQuestions = (talk: Talk) => talk.parts.flatMap(({ questions }) => questions);

/** Listens to one answer, and remembers what was said */
async function hearAnswer(id: string, question: number): Promise<Heard> {
  const [voice] = await loadVoices(id, [question]);
  const heard = voice.data.length > NO_SOUND ? await hear(getAi(), voice) : SILENT;
  await d1()
    .prepare("UPDATE ielts_results SET detail = json_set(detail, ?, json(?)) WHERE id = ? AND status <> 'done'")
    .bind(`$.heard.q${question}`, JSON.stringify(heard), id)
    .run();
  return heard;
}

/**
 * Keeps a piece of an answer. After the last one the AI listens to it, while the student hears the next question already.
 * Sending it twice does no harm
 */
export async function saveAnswer(user: User, id: string, question: number, piece: number, type: string, data: string, isLast: boolean): Promise<boolean> {
  const row = await find(user.id, id);
  const talk = row && findTalk(row.item);
  if (row?.status !== "open" || !talk || question >= listQuestions(talk).length || !isVoice(type, data)) return false;
  await d1().prepare("INSERT OR REPLACE INTO mock_voices (attemptId, question, piece, type, data) VALUES (?, ?, ?, ?, ?)").bind(id, question, piece, type, data).run();
  // If that fails, there is another try at the end
  if (isLast) await goOn(hearAnswer(id, question)).catch((error) => console.error("IELTS Speaking, listening:", error));
  return true;
}

/** Of the longest answers, to judge the pronunciation by */
const MOST_VOICES = 2;

/** All answers are there. Returns the marks, or what to tell the student, who can try it again then */
export async function finishTalk(userId: string, id: string): Promise<CheckedWork | StillMarking | string> {
  const known = await find(userId, id);
  if (!known || known.skill !== "speaking") return "Bunday javob topilmadi";
  if (known.status === "done") return toWork(known);
  const row = await d1()
    .prepare(`UPDATE ielts_results SET status = 'marking', createdAt = ?1 WHERE id = ?2 AND (status = 'open' OR createdAt < ?1 - ${MARKING_MS}) RETURNING *`)
    .bind(Date.now(), id)
    .first<Row>();
  const talk = findTalk(known.item);
  const seconds = known.status === "open" ? (Date.now() - known.createdAt) / 1000 : 0;
  if (!row) return { isMarking: true };
  if (!talk) return BUSY;

  const mark = async () => {
    try {
      const heard: Record<string, Heard> = JSON.parse(row.detail).heard;
      const questions = listQuestions(talk);
      const all = await Promise.all(questions.map((_, i) => heard[`q${i}`] ?? hearAnswer(id, i)));
      let at = 0;
      const parts = talk.parts.map(({ title, questions }) => ({ title, answers: questions.map(({ text }) => ({ question: text, heard: all[at++] })) }));
      const longest = all
        .map(({ seconds }, question) => ({ seconds, question }))
        .filter(({ seconds }) => seconds > 0)
        .sort((a, b) => b.seconds - a.seconds)
        .slice(0, MOST_VOICES);
      const voices = longest.length ? await loadVoices(id, longest.map(({ question }) => question)) : [];
      const { marks, note } = await judgeSpeaking(getAi(), parts, voices, PRACTICE_PANEL);
      const work = await finish(id, toSpeakingBand(marks), { marks, note, answers: questions.map(({ text }, i) => ({ question: text, text: all[i].text })) }, seconds);
      // Nobody needs the voice any more
      await d1().prepare("DELETE FROM mock_voices WHERE attemptId = ?").bind(id).run();
      return work;
    } catch (error) {
      console.error("IELTS Speaking:", error);
      await d1().prepare("UPDATE ielts_results SET status = 'open' WHERE id = ? AND status = 'marking'").bind(id).run();
      return BUSY;
    }
  };
  return goOn(mark());
}

/** For the timer: marks a talk again if the server has stopped in the middle of it, and forgets those that nobody has finished */
export async function lookAfterIelts(): Promise<void> {
  const db = d1();
  const stuck = await db
    .prepare("SELECT id, userId FROM ielts_results WHERE skill = 'speaking' AND status = 'marking' AND createdAt < ? LIMIT 1")
    .bind(Date.now() - MARKING_MS)
    .first<{ id: string; userId: string }>();
  if (stuck) await finishTalk(stuck.userId, stuck.id);

  const until = Date.now() - OPEN_MS;
  await db.batch([
    db.prepare("DELETE FROM mock_voices WHERE attemptId IN (SELECT id FROM ielts_results WHERE status <> 'done' AND createdAt < ?)").bind(until),
    db.prepare("DELETE FROM ielts_results WHERE status <> 'done' AND createdAt < ?").bind(until),
  ]);
}
