// The answers of an IELTS Reading that is not finished yet. They stay on the phone, because an hour is long and
// Telegram may close the Mini App in between.

import { IELTS, type Passage } from "@/lib/skills/ielts";
import { getIelts } from "@/lib/skills";

/** By the number of the question */
export type Answers = Record<number, string>;

export interface Draft {
  answers: Answers;
  /** When the time is over. Null without a clock */
  endsAt: number | null;
}

const keyOf = (id: string) => `qooduq-${id}`;

/** Undefined if there is none, or if its time is over */
export function readDraft(id: string): Draft | undefined {
  try {
    const draft: Draft | null = JSON.parse(localStorage.getItem(keyOf(id)) ?? "null");
    if (draft && (draft.endsAt === null || draft.endsAt > Date.now())) return draft;
  } catch {
    // The browser does not let us store anything
  }
}

export function saveDraft(id: string, draft: Draft | null) {
  try {
    if (draft) localStorage.setItem(keyOf(id), JSON.stringify(draft));
    else localStorage.removeItem(keyOf(id));
  } catch {
    // Then it lasts until the exercise is closed
  }
}

/** The texts that belong to "ielts-1" or "ielts-1-2" */
export function getPassages(id: string): Passage[] {
  const { test, passage } = getIelts(id)!;
  const { passages } = IELTS[test - 1];
  return passage ? [passages[passage - 1]] : passages;
}
