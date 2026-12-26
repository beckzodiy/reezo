import { getRequestContext } from "@cloudflare/next-on-pages";
import { SHOWN_PHOTO, type User } from "./db";
import { getMiniAppLink, getPremiumUntil } from "./payments";
import { toFirstName } from "./profile";
import { refuse, withUser } from "./respond";
import {
  countRight,
  findProblem,
  hasSameShape,
  LEAST_OPTIONS,
  MOST,
  TEST_PARAM,
  toTestXp,
  type Answers,
  type TestDetails,
  type TestDraft,
  type TestQuestion,
  type TestResult,
  type TestSummary,
  type TestVisit,
} from "./tests";
import { cleanText } from "./text";
import { tashkentDay } from "./time";

function d1() {
  return getRequestContext().env.DB;
}

/** Answers a request of a teacher. Admins can do the same. */
export const withTeacher = (answer: (teacher: User) => Promise<Response>) =>
  withUser(async (user) => (user.role === "student" ? refuse("Bu sahifa o'qituvchilar uchun", 403) : answer(user)));

export const NO_TEST = "Bunday test topilmadi";

interface Row {
  id: string;
  teacherId: string;
  title: string;
  questions: string;
  showAnswers: number;
  isOpen: number;
}

const toQuestions = (row: Pick<Row, "questions">): TestQuestion[] => JSON.parse(row.questions);

/** Names have a space that does not break, see joinName */
const toPlainName = (name: string) => name.replace(/\u00a0/g, " ");

// ─── What teachers do ───

/** Keeps the lines of a question, unlike cleanText */
const cleanLines = (text: unknown, length: number) =>
  typeof text !== "string"
    ? ""
    : text
        .split("\n")
        .map((line) => cleanText(line, length))
        .join("\n")
        .trim()
        .slice(0, length);

/** Takes a whole and valid test from a request, or returns null. */
export function toTestDraft({ title, questions, showAnswers }: Record<string, unknown>): TestDraft | null {
  if (!Array.isArray(questions) || questions.length > MOST.questions) return null;
  const draft: TestDraft = {
    title: cleanText(title, MOST.title),
    showAnswers: showAnswers !== false,
    questions: questions.map((question): TestQuestion => {
      const { text, options, right } = (question ?? {}) as Record<string, unknown>;
      return {
        text: cleanLines(text, MOST.text),
        options: Array.isArray(options) ? options.slice(0, MOST.options).map((option) => cleanText(option, MOST.option)) : [],
        right: Number.isInteger(right) ? (right as number) : -1,
      };
    }),
  };
  return findProblem(draft) || draft.questions.some((q) => q.options.length < LEAST_OPTIONS) ? null : draft;
}

export async function listTests(teacherId: string): Promise<TestSummary[]> {
  const { results } = await d1()
    .prepare(
      `SELECT t.id, t.title, json_array_length(t.questions) AS count, t.isOpen,
              (SELECT count(*) FROM test_results r WHERE r.testId = t.id AND r.finishedAt IS NOT NULL) AS finished
       FROM tests t WHERE t.teacherId = ? ORDER BY t.createdAt DESC`
    )
    .bind(teacherId)
    .all<Omit<TestSummary, "isOpen"> & { isOpen: number }>();
  return results.map((test) => ({ ...test, isOpen: test.isOpen === 1 }));
}

/** Returns the id, or null if the teacher has too many tests already */
export async function createTest(teacherId: string, { title, questions, showAnswers }: TestDraft): Promise<string | null> {
  const row = await d1()
    .prepare(
      `INSERT INTO tests (id, teacherId, title, questions, showAnswers, createdAt)
       SELECT lower(hex(randomblob(8))), ?1, ?2, ?3, ?4, ?5 WHERE (SELECT count(*) FROM tests WHERE teacherId = ?1) < ?6
       RETURNING id`
    )
    .bind(teacherId, title, JSON.stringify(questions), +showAnswers, Date.now(), MOST.tests)
    .first<{ id: string }>();
  return row?.id ?? null;
}

const findOwn = (teacherId: string, id: string) =>
  d1().prepare("SELECT * FROM tests WHERE id = ? AND teacherId = ?").bind(id, teacherId).first<Row>();

/** Everything about an own test, with what the students have answered. The last ones come first */
export async function getTest(teacherId: string, id: string): Promise<TestDetails | null> {
  const row = await findOwn(teacherId, id);
  if (!row) return null;
  const [{ results }, link] = await Promise.all([
    d1()
      .prepare(
        `SELECT u.publicId AS id, r.name, ${SHOWN_PHOTO} AS photoUrl, r.startedAt, r.finishedAt, r.answers
         FROM test_results r JOIN users u ON u.id = r.userId
              LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
         WHERE r.testId = ? ORDER BY coalesce(r.finishedAt, r.startedAt) DESC`
      )
      .bind(id)
      .all<Omit<TestResult, "answers"> & { answers: string }>(),
    getMiniAppLink(TEST_PARAM + id),
  ]);
  return {
    id,
    title: row.title,
    questions: toQuestions(row),
    showAnswers: row.showAnswers === 1,
    isOpen: row.isOpen === 1,
    link,
    results: results.map((result) => ({ ...result, answers: JSON.parse(result.answers) })),
  };
}

/** Changes a test. Returns why it is not possible, or null. */
export async function saveTest(teacherId: string, id: string, draft: TestDraft): Promise<"missing" | "shape" | null> {
  const row = await findOwn(teacherId, id);
  if (!row) return "missing";
  // The answers of students belong to the questions as they were. Words and the right option can still be corrected
  const { meta } = await d1()
    .prepare(
      `UPDATE tests SET title = ?1, questions = ?2, showAnswers = ?3
       WHERE id = ?4 AND (?5 OR NOT EXISTS (SELECT 1 FROM test_results WHERE testId = ?4))`
    )
    .bind(draft.title, JSON.stringify(draft.questions), +draft.showAnswers, id, +hasSameShape(toQuestions(row), draft.questions))
    .run();
  return meta.changes > 0 ? null : "shape";
}

/** Returns false if it is not a test of this teacher. The same for the next two */
export async function openTest(teacherId: string, id: string, isOpen: boolean): Promise<boolean> {
  const { meta } = await d1().prepare("UPDATE tests SET isOpen = ? WHERE id = ? AND teacherId = ?").bind(+isOpen, id, teacherId).run();
  return meta.changes > 0;
}

export async function deleteTest(teacherId: string, id: string): Promise<boolean> {
  if (!(await findOwn(teacherId, id))) return false;
  await d1().batch([
    d1().prepare("DELETE FROM test_results WHERE testId = ?").bind(id),
    d1().prepare("DELETE FROM tests WHERE id = ?").bind(id),
  ]);
  return true;
}

/** Lets a student try once more. XP that came from the first time stay, and no others follow */
export async function resetResult(teacherId: string, id: string, publicId: string): Promise<boolean> {
  const { meta } = await d1()
    .prepare(
      `DELETE FROM test_results WHERE testId = (SELECT id FROM tests WHERE id = ? AND teacherId = ?)
       AND userId = (SELECT id FROM users WHERE publicId = ?)`
    )
    .bind(id, teacherId, publicId)
    .run();
  return meta.changes > 0;
}

// ─── What students do ───

export async function visitTest(user: User, id: string): Promise<TestVisit | null> {
  const [tests, results, xp] = await d1().batch([
    d1().prepare("SELECT t.*, u.name AS teacher FROM tests t JOIN users u ON u.id = t.teacherId WHERE t.id = ?").bind(id),
    d1().prepare("SELECT name, finishedAt, answers FROM test_results WHERE testId = ? AND userId = ?").bind(id, user.id),
    d1().prepare("SELECT xp FROM xp_events WHERE userId = ? AND kind = 'test' AND ref = ?").bind(user.id, id),
  ]);
  const row = tests.results[0] as (Row & { teacher: string }) | undefined;
  if (!row) return null;
  const mine = results.results[0] as { name: string; finishedAt: number | null; answers: string } | undefined;
  const questions = toQuestions(row);
  const showsAnswers = row.showAnswers === 1;
  const state =
    row.teacherId === user.id ? "mine" : mine?.finishedAt ? "done" : mine ? "started" : row.isOpen === 1 ? "new" : "closed";
  const visit: TestVisit = {
    title: row.title,
    teacher: toFirstName(row.teacher),
    count: questions.length,
    state,
    name: mine?.name ?? toPlainName(user.name),
    isPremium: (await getPremiumUntil(user.id)) !== null,
  };
  // The right answers never leave the server before the student has finished
  if (state === "started" || (state === "done" && showsAnswers)) visit.questions = questions.map(({ text, options }) => ({ text, options }));
  if (state === "done") {
    const answers: Answers = JSON.parse(mine!.answers);
    visit.result = {
      right: countRight(questions, answers),
      xp: (xp.results[0] as { xp: number } | undefined)?.xp ?? 0,
      ...(showsAnswers && { answers, key: questions.map((q) => q.right) }),
    };
  }
  return visit;
}

/** Nothing happens if the student has started already, or if the test is closed */
export async function startTest(user: User, id: string, name: string): Promise<void> {
  await d1()
    .prepare(
      `INSERT OR IGNORE INTO test_results (testId, userId, name, startedAt)
       SELECT id, ?2, ?3, ?4 FROM tests WHERE id = ?1 AND isOpen = 1 AND teacherId <> ?2`
    )
    .bind(id, user.id, name, Date.now())
    .run();
}

/** Only the first answers count. With Premium they bring XP. */
export async function finishTest(user: User, id: string, given: unknown[]): Promise<void> {
  const row = await d1().prepare("SELECT questions FROM tests WHERE id = ?").bind(id).first<Pick<Row, "questions">>();
  if (!row) return;
  const questions = toQuestions(row);
  const answers: Answers = questions.map(({ options }, i) => {
    const answer = given[i];
    return Number.isInteger(answer) && (answer as number) >= 0 && (answer as number) < options.length ? (answer as number) : null;
  });
  const xp = (await getPremiumUntil(user.id)) ? toTestXp(countRight(questions, answers)) : 0;
  const now = Date.now();
  await d1().batch([
    d1()
      .prepare("UPDATE test_results SET answers = ?, finishedAt = ? WHERE testId = ? AND userId = ? AND finishedAt IS NULL")
      .bind(JSON.stringify(answers), now, id, user.id),
    ...(xp > 0
      ? [
          d1()
            .prepare(
              `INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day)
               SELECT userId, 'test', testId, ?1, ?2 FROM test_results WHERE testId = ?3 AND userId = ?4 AND finishedAt = ?5`
            )
            .bind(xp, tashkentDay(), id, user.id, now),
        ]
      : []),
  ]);
}
