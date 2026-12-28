import { getRequestContext } from "@cloudflare/next-on-pages";
import { getAi } from "../ai";
import { toSpeakingBand } from "../bands";
import type { User } from "../db";
import { hear, judgeOneTask, judgeSpeaking, PRACTICE_PANEL, type Heard } from "../examiner";
import { countWritten, TASK_LENGTH, type SpeakingQuestion } from "../mock";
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
  type IeltsResult,
  type IeltsState,
  type NoChecks,
  type Skill,
  type StillMarking,
} from ".";
import { getIeltsLink } from "./bot";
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
  const [mock, premiumUntil, link, student, results] = await Promise.all([
    getMockState(user),
    getPremiumUntil(user.id),
    getIeltsLink(user.id),
    d1().prepare("SELECT target, examDay FROM ielts_students WHERE userId = ?").bind(user.id).first<{ target: number | null; examDay: string | null }>(),
    d1()
      .prepare(
        `SELECT id, skill, item, band, detail ->> '$.right' AS "right", detail ->> '$.total' AS total, createdAt FROM ielts_results
         WHERE userId = ? AND status = 'done' ORDER BY createdAt DESC LIMIT ${SHOWN_RESULTS}`
      )
      .bind(user.id)
      .all<IeltsResult>(),
  ]);
  return {
    name: toFirstName(user.name),
    target: student?.target ?? null,
    examDay: student?.examDay ?? null,
    premiumUntil,
    link,
    checks: await getChecks(user, premiumUntil !== null),
    results: results.results,
    mock,
  };
}

/** Listening and Reading are marked in the app. Returns null if the numbers can't be right. The same id counts once */
export async function saveResult(user: User, { requestId, skill, item, right, total }: Record<string, unknown>): Promise<IeltsResult | null> {
  if (skill !== "listening" && skill !== "reading") return null;
  if (typeof requestId !== "string" || !/^[\w-]{8,64}$/.test(requestId) || typeof item !== "string" || !/^[\w-]{1,20}$/.test(item)) return null;
  if (!Number.isInteger(total) || !Number.isInteger(right)) return null;
  const [all, good] = [total as number, right as number];
  if (all < 1 || all > 40 || good < 0 || good > all) return null;
  const result = { id: `${user.id}-${requestId}`, skill, item, band: toPartBand(skill, good, all), right: good, total: all, createdAt: Date.now() } as const;
  await d1()
    .prepare("INSERT OR IGNORE INTO ielts_results (id, userId, skill, item, status, band, detail, createdAt) VALUES (?, ?, ?, ?, 'done', ?, ?, ?)")
    .bind(result.id, user.id, skill, item, result.band, JSON.stringify({ right: good, total: all }), result.createdAt)
    .run();
  return result;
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

const finish = async (id: string, band: number, detail: Detail): Promise<CheckedWork> => {
  const row = await d1()
    .prepare("UPDATE ielts_results SET status = 'done', band = ?, detail = ? WHERE id = ? RETURNING *")
    .bind(band, JSON.stringify(detail), id)
    .first<Row>();
  return toWork(row!);
};

/** Lets the work go on for a while even if the student has closed the app, so that the result is there the next time */
function goOn<T>(work: Promise<T>): Promise<T> {
  getRequestContext().ctx.waitUntil(work.catch(() => {}));
  return work;
}

export const BUSY = "AI hozir javob bermadi. Birozdan keyin qayta urinib ko'ring, hech narsa yo'qolmadi.";

// ─── Writing ───

/** Returns the marks, or what to tell the student */
export async function checkWriting(user: User, { task: taskId, text, requestId }: Record<string, unknown>): Promise<CheckedWork | StillMarking | string> {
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
      return await finish(id, toSpeakingBand(marks), { marks, note, text: written });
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
      const work = await finish(id, toSpeakingBand(marks), { marks, note, answers: questions.map(({ text }, i) => ({ question: text, text: all[i].text })) });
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
