// The notes over the first three places of the ranking. Shared by the server and the Mini App, so keep it free of server
// imports. The rules are in ratingNoteStore.ts

/** Whoever has one of the first places can write a note that everybody sees */
export const NOTE_PLACES = 3;
export const NOTE_LENGTH = 60;

export const REACTIONS = ["heart", "fire", "star"] as const;
export type Reaction = (typeof REACTIONS)[number];

export interface RatingNote {
  id: string;
  text: string;
  /** The Telegram channel that the text mentions as "@username" */
  channel: { username: string; title: string } | null;
  reactions: Record<Reaction, number>;
  /** What the student who looks at it has tapped */
  mine: Reaction | null;
  /** The author can, and admins can */
  canRemove: boolean;
}
