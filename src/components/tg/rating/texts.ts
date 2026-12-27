// What the notes over the first three places say

import { NOTE_PLACES } from "@/lib/ratingNotes";

export const N = {
  write: "Fikr yozing",
  join: `Top ${NOTE_PLACES} ga kiring`,
  place: (place: number) => `Siz ${place}-o'rindasiz`,
  about: "Fikringizni hamma shu yerda ko'radi",
  standing: (place: number, xp: string) => `${place}-o'rin, ${xp} XP`,
  profile: "Profilni ochish",
  reactions: { heart: "Yurak", fire: "Olov", star: "Yulduz" },
  edit: "O'zgartirish",
  remove: "O'chirish",
  sure: "Fikr o'chirilsinmi?",
  /** For admins */
  consequence: (name: string) => `${name} 7 kun davomida yangi fikr yoza olmaydi.`,
  title: "Fikringiz",
  close: "Yopish",
  phrases: "Inglizcha tayyor iboralar",
  addChannel: "Telegram kanal",
  channelHint: "Kanalingizni @nomi bilan yozing",
  post: "Joylash",
  leaves: `Top ${NOTE_PLACES} dan chiqsangiz, fikr o'chadi`,
};

export const PHRASES = ["Catch me if you can", "One more lesson", "See you at the top", "Never give up"];
