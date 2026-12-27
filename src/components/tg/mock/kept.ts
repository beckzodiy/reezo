// What the phone itself keeps of a running exam. The app is maybe closed by accident, or there is no connection.

import type { MockAnswers } from "@/lib/mock";

const KEY = "qooduq-mock";

export interface Kept {
  id: string;
  /** By the clock of the server */
  at: number;
  answers: MockAnswers;
  tasks: [string, string];
}

export function readKept(): Kept | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    return null; // the browser does not let us store anything
  }
}

export function keep(kept: Kept | null) {
  try {
    if (kept) localStorage.setItem(KEY, JSON.stringify(kept));
    else localStorage.removeItem(KEY);
  } catch {
    // Then only the server has it
  }
}

/** Whether an exam was open on this phone when the app was closed. Then every second counts */
export const hasOpenMock = () => readKept() !== null;
