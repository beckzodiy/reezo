// What there is to practise. The app loads it only when somebody opens a skill, because it is long. The server marks with it.

import type { MockGroup } from "@/lib/mock";
import type { Skill } from "@/lib/ielts";
import { WRITING_TASKS } from "@/lib/ielts/writing";
import PARTS from "@/lib/ielts/listening.json";
import TALKS from "@/lib/ielts/speaking.json";
import { IELTS, type Item as ReadingItem } from "@/lib/skills/ielts";
import type { SpeakingQuestion } from "@/lib/mock";

type Line = [who: string, text: string] | number;
/** A question together with its answer. Practice is no secret, unlike the exam */
export type OpenGroup = Omit<MockGroup, "items"> & { items: (MockGroup["items"][number] & Pick<ReadingItem, "proof" | "why">)[] };

export interface Paper {
  id: string;
  skill: "listening" | "reading";
  title: string;
  minutes: number;
  count: number;
  /** The number of the first question, as in a whole test */
  first: number;
  groups: OpenGroup[];
  /** Only in Reading */
  text?: string[];
  hasLetters?: boolean;
  /** Only in Listening: the recording, and what is said in it */
  audio?: string;
  script?: Line[];
}

export interface Talk {
  id: string;
  title: string;
  parts: { title: string; card?: { topic: string; points: string[]; last: string }; questions: SpeakingQuestion[] }[];
  endFrom: number;
  endTo: number;
}

const count = (groups: OpenGroup[]) => groups.reduce((sum, { kind, items }) => sum + items.filter(({ ask }) => kind !== "gap" || ask.includes("___")).length, 0);

const LISTENING: Paper[] = (PARTS as unknown as { id: string; title: string; seconds: number; groups: OpenGroup[]; script: Line[] }[]).map((part, i) => ({
  id: part.id,
  skill: "listening",
  title: part.title,
  minutes: Math.round(part.seconds / 60),
  count: count(part.groups),
  first: i * 10 + 1,
  groups: part.groups,
  // Another recording gets another address, because phones keep the old one for a while
  audio: `/ielts/${part.id}.mp3?${part.seconds}`,
  script: part.script,
}));

const READING: Paper[] = IELTS.flatMap(({ passages }, test) => {
  let next = 1;
  return passages.map((passage, i) => {
    const groups: OpenGroup[] = passage.groups.map(({ uz: _, task, ...group }) => ({ ...group, task: [task] }));
    const first = next;
    next += count(groups);
    return { id: `reading-${test + 1}-${i + 1}`, skill: "reading" as const, title: passage.title, minutes: 20, count: next - first, first, groups, text: passage.text, hasLetters: passage.hasLetters };
  });
});

export const PAPERS = { listening: LISTENING, reading: READING };
export const SPEAKING = TALKS as unknown as Talk[];
export { WRITING_TASKS };

/** The title of something that was practised, or its id if it is gone */
export const findTitle = (skill: Skill, id: string): string =>
  (skill === "writing" ? WRITING_TASKS : skill === "speaking" ? SPEAKING : PAPERS[skill]).find((one) => one.id === id)?.title ?? id;
