// Private tests that teachers make. Only somebody with the link can open one. See components/tg/tests.
// Shared by the server and the Mini App, so keep it free of server imports.

/** t.me/<bot>?startapp=t_<id> opens a test */
export const TEST_PARAM = "t_";

/** What fits into a test. The lengths are in letters */
export const MOST = { tests: 200, questions: 100, options: 6, title: 80, text: 600, option: 200, name: 60 };
export const LEAST_OPTIONS = 2;

/** XP for every right answer, and for a whole test. Only students with Premium get them, and only once for a test */
export const ANSWER_XP = 5;
export const MOST_TEST_XP = 100;
export const toTestXp = (right: number) => Math.min(MOST_TEST_XP, right * ANSWER_XP);

export interface TestQuestion {
  text: string;
  options: string[];
  /** Number of the right option, or -1 as long as the teacher has not chosen one */
  right: number;
}

/** What a teacher writes */
export interface TestDraft {
  title: string;
  questions: TestQuestion[];
  /** Students see the right answers when they have finished */
  showAnswers: boolean;
}

/** A test in the list of its teacher */
export interface TestSummary {
  id: string;
  title: string;
  /** Questions */
  count: number;
  isOpen: boolean;
  /** Students who have finished */
  finished: number;
}

/** What one student has done, as the teacher sees it */
export interface TestResult {
  /** The public id. Teachers do not see the one of Telegram */
  id: string;
  /** What the student has written */
  name: string;
  photoUrl: string | null;
  startedAt: number;
  /** Null if the student has not finished yet */
  finishedAt: number | null;
  answers: Answers;
}

/** The number of the chosen option for every question, or null */
export type Answers = (number | null)[];

/** Everything about a test for its teacher */
export interface TestDetails extends TestDraft {
  id: string;
  isOpen: boolean;
  link: string;
  results: TestResult[];
}

/** What a student sees who opens the link */
export interface TestVisit {
  title: string;
  /** First name */
  teacher: string;
  count: number;
  /** "mine" is for the teacher, who has another page for it */
  state: "new" | "closed" | "started" | "done" | "mine";
  /** What the teacher will see as the name, until the student changes it */
  name: string;
  isPremium: boolean;
  /** Only while the student answers, and at the end if the answers are shown */
  questions?: Omit<TestQuestion, "right">[];
  /** Only at the end */
  result?: {
    right: number;
    xp: number;
    /** Missing if the teacher does not show the answers */
    answers?: Answers;
    key?: number[];
  };
}

export const countRight = (questions: Pick<TestQuestion, "right">[], answers: Answers) =>
  questions.filter((q, i) => answers[i] === q.right).length;

/** The first thing that is still missing. `question` counts from 0 */
export interface Problem {
  kind: "title" | "none" | "text" | "options" | "same" | "right";
  question?: number;
}

export function findProblem({ title, questions }: TestDraft): Problem | null {
  if (!title.trim()) return { kind: "title" };
  if (questions.length === 0) return { kind: "none" };
  for (const [question, { text, options, right }] of Array.from(questions.entries())) {
    const words = options.map((option) => option.trim());
    if (!text.trim()) return { kind: "text", question };
    if (words.length < LEAST_OPTIONS || words.some((option) => !option)) return { kind: "options", question };
    if (new Set(words).size < words.length) return { kind: "same", question };
    if (right < 0 || right >= words.length) return { kind: "right", question };
  }
  return null;
}

/** Answers fit only as long as there are the same questions with the same number of options */
export const hasSameShape = (a: TestQuestion[], b: TestQuestion[]) =>
  a.length === b.length && a.every((q, i) => q.options.length === b[i].options.length);

// ─── A test that was written somewhere else ───

const MARK = "[*+#]";
const LETTER = "[A-Fa-fА-Еа-еСс]";
/** Where a letter can stand. Some letters look the same in both alphabets */
const PLACES: Record<string, string> = { A: "0", B: "1", C: "2", D: "3", E: "4", F: "5", А: "0", Б: "1", В: "12", С: "2", Г: "3", Д: "4", Е: "45" };
const OPTION = new RegExp(`^(${MARK}?)\\s*(${LETTER})\\s*([).])\\s*(.+)$`);
/** Several options in one line: "A) go B) goes" */
const NEXT_OPTION = new RegExp(`\\s+(?=${MARK}?${LETTER}\\)\\s*\\S)`);
const RIGHT_ANSWER = new RegExp(`^(?:to[‘’'ʻ\`]?g[‘’'ʻ\`]?ri\\s+javob|javob|answer|жавоб|ответ)\\s*[:=–-]?\\s*(${LETTER})[).]?$`, "i");
/** Right answers at the end: "1-B, 2-C" */
const KEY = new RegExp(`^(?:\\d{1,3}\\s*[-–.):=]?\\s*${LETTER}(?:[\\s,;]+|$))+$`);
const KEY_PART = new RegExp(`(\\d{1,3})\\s*[-–.):=]?\\s*(${LETTER})`, "g");
const NUMBER = /^(\d{1,3})\s*[).]\s*/;

/**
 * Reads questions with options A), B), C) from a text. The right option has a * or + before or after it, or it stands under
 * the options ("Javob: B") or at the end of the text ("1-B, 2-C").
 */
export function readQuestions(source: string): TestQuestion[] {
  const found: (TestQuestion & { number: number | null; letters: string[] })[] = [];
  const choose = (question: (typeof found)[number] | undefined, letter: string) => {
    const right = question?.letters.indexOf(letter.toUpperCase()) ?? -1;
    if (question && right >= 0) question.right = right;
  };
  for (const whole of source.split(/\r?\n/)) {
    const line = whole.trim();
    if (!line) continue;
    if (KEY.test(line)) {
      for (const [, number, letter] of Array.from(line.matchAll(KEY_PART))) {
        choose(found.find((q) => q.number === +number) ?? found[+number - 1], letter);
      }
      continue;
    }
    for (const part of line.split(NEXT_OPTION)) {
      const last = found[found.length - 1];
      const answer = part.match(RIGHT_ANSWER);
      if (answer) {
        choose(last, answer[1]);
        continue;
      }
      const option = part.match(OPTION);
      // "A. Navoiy" begins a question, unless an option A is what comes next
      if (option && last && (option[3] === ")" || PLACES[option[2].toUpperCase()].includes(`${last.options.length}`))) {
        const [, before, letter, , text] = option;
        const words = text.replace(/\s*[*+]$/, "");
        if (before || words !== text) last.right = last.options.length;
        last.options.push(words.slice(0, MOST.option));
        last.letters.push(letter.toUpperCase());
        continue;
      }
      const number = part.match(NUMBER);
      const text = part.replace(NUMBER, "");
      // The second line of a question
      if (last && last.options.length === 0 && !number) {
        last.text = `${last.text}\n${text}`;
        continue;
      }
      // Words over the first question, such as "Choose the right answer"
      if (last && last.options.length === 0 && last.number === null) found.pop();
      found.push({ text, options: [], right: -1, number: number && +number[1], letters: [] });
    }
  }
  return found
    .filter((q) => q.options.length > 0 || q.number !== null)
    .slice(0, MOST.questions)
    .map(({ text, options, right }) => ({
      text: text.slice(0, MOST.text),
      options: options.slice(0, MOST.options).concat(Array(Math.max(0, LEAST_OPTIONS - options.length)).fill("")),
      right: right < MOST.options ? right : -1,
    }));
}
