import type { CheckedWork, StillMarking } from "@/lib/ielts";
import { FAILED, toMessage } from "../tg/useApi";

const PAUSE_MS = 4000;
const MOST_LOST = 5;

/** Marking takes a while, and a phone may lose its connection meanwhile. The server goes on then, so asking again is enough */
export async function waitForMarks(ask: () => Promise<CheckedWork | StillMarking>): Promise<CheckedWork> {
  for (let lost = 0; ; ) {
    try {
      const answer = await ask();
      if (!("isMarking" in answer)) return answer;
    } catch (error) {
      if (toMessage(error) !== FAILED || ++lost > MOST_LOST) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }
}
