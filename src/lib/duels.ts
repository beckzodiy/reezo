// Two students compete for a week. Shared by the server and the Mini App, so keep it free of server imports.

export const DUEL_DAYS = 7;
/** QCOIN for the winner. If both have the same, everybody gets half of it */
export const DUEL_PRIZE = 10;
/** Whoever has less XP than that gets no QCOIN, so that nobody wins them against an account that does nothing */
export const DUEL_LEAST = 300;
/** An invitation can be accepted for so many days */
export const CALL_DAYS = 3;
/** So many students can be invited in one day. A link counts only once, however many friends get it */
export const CALLS_PER_DAY = 3;

/** t.me/<bot>?start=d_<id of the duel> opens the chat with the bot, and its button the duel */
export const DUEL_PARAM = "d_";

/** The other one */
export interface Rival {
  publicId: string;
  /** First name only, and the picture if it is shown to others */
  name: string;
  photoUrl: string | null;
}

/** One that is running, or one that is over and whose result the student has not seen yet */
export interface Duel {
  id: string;
  rival: Rival;
  mine: number;
  theirs: number;
  /** Milliseconds from now, or null if it is over */
  endsIn: number | null;
  /** QCOIN that it has brought. 0 while it is running */
  prize: number;
}

export interface DuelCall {
  id: string;
  rival: Rival;
}

/** Everything about duels that the Mini App shows of the current user */
export interface DuelState {
  duel: Duel | null;
  /** Who wants to compete with this student, the newest first */
  calls: DuelCall[];
  /** Whom the student has invited and who has not answered yet */
  sent: DuelCall | null;
}

/** What a link leads to */
export type LinkedCall =
  /** Can be accepted */
  | { state: "open"; id: string; rival: Rival }
  /** The own one */
  | { state: "mine" }
  /** Too old, taken back, or somebody else was faster */
  | { state: "gone"; rival: Rival | null };
