// What Bo'ta writes when Premium ends. "{name}" is left out if we do not know the name.

import type { Message } from "./botApi";

/** How many days before the end the bot writes */
export const NOTE_STEPS = [3, 1] as const;
export type NoteStep = (typeof NOTE_STEPS)[number];

type Note = Pick<Message, "sticker" | "text">;

const ENDS: Record<NoteStep, Note[]> = {
  3: [
    {
      sticker: "please",
      text: "Premium obunangiz {when} tugaydi{, name} 🥺\n\nMen esa video darslarning birinchi qatoridan ikkimizga joy olib qo'ygandim. Joyingizni tuyaqushga berib yuboraymi yoki Premiumni yangilaymizmi?",
    },
    {
      sticker: "think",
      text: "Tuyog'im bilan sanab chiqdim{, name}: Premium obunangiz {when} tugaydi 🤔\n\nKeyin kunlik bonus ikki barobar kamayadi, video kanal eshigi ham yopiladi. Kamaytirishni yomon ko'raman, yangilab qo'ya qolaylik!",
    },
  ],
  1: [
    {
      sticker: "cry",
      text: "Premium obunangiz {when} tugaydi{, name} 😭\n\nVideo kanal eshigini yopishim kerak bo'ladi, eshik esa og'ir, men kichkina bo'taman! Keling, uni ochiq qoldiramiz.",
    },
    {
      sticker: "tea",
      text: "Choy damladim, video darsni ham tayyorladim{, name} 🍵\n\nFaqat bitta muammo bor: Premium obunangiz {when} tugaydi. Yangilasangiz, choyni birga ichamiz!",
    },
  ],
};

/** Students can be children, and Premium costs money */
const ASK_FIRST = "\n\n18 yoshga to'lmagan bo'lsangiz, avval ota-onangizdan so'rang.";

const FAILED: Note = {
  sticker: "think",
  text: "Telegram Premium obunangizni yangilay olmadi{, name} 🤔\n\nHisobingizda Stars yetmagan bo'lishi mumkin. Stars qo'shib, Premiumni qaytadan oling, bo'lmasa video kanal yopiladi.",
};

/** For those whom the bot has taken out of the channel */
const OUT: Record<"ended" | "never", Note> = {
  ended: {
    sticker: "cry",
    text: "Premium obunangiz tugadi, shuning uchun sizni video darslar kanalidan chiqardim{, name} 😢\n\nJoyingizni hech kimga bermayman: Premiumni yangilasangiz, kanal yana ochiladi.",
  },
  never: {
    sticker: "hello",
    text: "Video darslar kanali Premium o'quvchilar uchun{, name} 🙂\n\nPremium olsangiz, eshik sizga ham ochiladi!",
  },
};

const finish = ({ sticker, text }: Note, name: string, button: string): Message => ({
  sticker,
  // As a function, because "$" would mean something in a text
  text: text.replace("{, name}", () => name && `, ${name}`),
  button,
  page: "premium",
});

const toWhen = (days: number) => (days <= 0 ? "bugun" : days === 1 ? "ertaga" : `${days} kundan keyin`);

/** `days` from today to the day on which Premium ends, and any number as `turn`, so that the texts are not always the same */
export function writeEnding({ step, days, name, turn }: { step: NoteStep; days: number; name: string; turn: number }): Message {
  const note = ENDS[step][turn % ENDS[step].length];
  return finish({ ...note, text: note.text.replace("{when}", toWhen(days)) + ASK_FIRST }, name, "💎 Premiumni yangilash");
}

export const writeFailed = (name: string) => finish(FAILED, name, "💎 Premiumni yangilash");
export const writeOut = (reason: keyof typeof OUT, name: string) =>
  finish(OUT[reason], name, reason === "ended" ? "💎 Premiumni yangilash" : "💎 Premium haqida");
