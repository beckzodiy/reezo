// What Bo'ta writes to students who stay away. "{name}" is left out if we do not know the name.

import type { Message } from "./botApi";

/** After how many days without learning the bot writes, with longer and longer breaks. Then it stays quiet */
export const STEPS = [1, 2, 4, 7, 14] as const;
/** 0 is for those who have come a moment ago and left without the first lesson */
export type Step = (typeof STEPS)[number] | 0;
/** The same for those who have not learned anything yet, counted from the day on which they came */
export const FIRST_STEPS = [1, 4, 14] as const satisfies readonly Step[];

type Reminder = Omit<Message, "button">;

/** For those who have not learned anything yet */
const FIRST_LESSON: Record<0 | (typeof FIRST_STEPS)[0 | 1], Reminder> = {
  0: {
    sticker: "hello",
    text: "Salom{, name}! Men Bo'taman 🐪\n\nBirinchi darsingiz juda qisqa: bir-ikki daqiqa yetadi. Sinab ko'ramizmi?",
  },
  1: {
    sticker: "tea",
    text: "Choy damladim, birinchi darsingiz ham tayyor{, name} 🍵\n\nChoy sovigunicha tugatib ulguramiz. Boshlaymizmi?",
  },
  4: {
    sticker: "read",
    text: "Kitobimni ochib, sizni kutyapman{, name} 📖\n\nBirinchi dars bir-ikki daqiqada tugaydi. Qani, ketdik!",
  },
};

/** For those who have learned on the last two days or longer, but not today yet */
const STREAK: Reminder[] = [
  {
    sticker: "please",
    text: "{streak} kunlik seriyangiz uzilib qolmasin{, name}! 🔥\n\nBugun hali dars qilmadik. Bitta dars kifoya.",
  },
  {
    sticker: "think",
    text: "Bugun nimadir esimizdan chiqmadimi{, name}? 🤔\n\n{streak} kunlik seriyangizni saqlash uchun bitta dars qilib qo'yaylik!",
  },
  {
    sticker: "tea",
    text: "Choy damladim, endi dars vaqti{, name} 🍵\n\nBesh daqiqa ajratsangiz, {streak} kunlik seriyangiz davom etadi 🔥",
  },
];

const AWAY: Record<Exclude<Step, 0 | 14>, Reminder[]> = {
  1: [
    {
      sticker: "ok",
      text: "Kecha zo'r boshladingiz{, name}! 👍\n\nBugun kunlik bonusingiz kattaroq. Bitta dars qilsangiz, seriyangiz ham 2 kunga yetadi.",
    },
    {
      sticker: "think",
      text: "O'rgangan so'zlaringiz esingizdami{, name}? 💡\n\nKeling, bugun yana bir nechta yangisini qo'shamiz!",
    },
  ],
  2: [
    {
      sticker: "please",
      text: "Sizni sog'indim{, name}! 🥺\n\nDarslarga qaytasizmi? Atigi besh daqiqa kifoya.",
    },
    {
      sticker: "please",
      text: "Qayerdasiz{, name}? 🥺\n\nMen darsga tayyorman, faqat siz yetishmayapsiz!",
    },
  ],
  4: [
    {
      sticker: "tea",
      text: "Choyim ham sovib qoldi, siz esa yo'qsiz{, name} 🍵\n\nQayting, birga dars qilamiz!",
    },
    {
      sticker: "read",
      text: "O'rgangan so'zlaringiz sizni sog'indi{, name} 📖\n\nUlar esdan chiqmasidan bitta dars qilib olaylikmi?",
    },
  ],
  7: [
    {
      sticker: "cry",
      text: "Bir haftadan beri ko'rishmadik{, name} 😢\n\nSizni juda sog'indim. Missiyangiz xaritada to'xtagan joyida turibdi, qaytib kelsangiz, birga davom etamiz!",
    },
  ],
};

const LAST: Reminder = {
  sticker: "love",
  text: "Ko'pdan beri ko'rishmadik{, name} ❤️\n\nSizni bezovta qilmaslik uchun darslarni boshqa eslatmayman. Darslaringiz joyida turibdi: qachon xohlasangiz, qaytib keling!",
};

const HOW_TO_STOP = "\n\nEslatmalarni o'chirish: /stop";

export interface Occasion {
  step: Step;
  /** Something has been learned at all */
  hasLearned: boolean;
  /** Days in a row up to yesterday */
  streak: number;
  /** First name, or an empty text */
  name: string;
  /** The bot has never reminded this student before */
  isFirst: boolean;
  /** Any number, so that the texts are not always the same */
  turn: number;
}

function choose({ step, hasLearned, streak }: Occasion): { choices: Reminder[]; button: string } {
  if (step === 14) return { choices: [LAST], button: "🐪 Darsga qaytish" };
  if (!hasLearned || step === 0) return { choices: [FIRST_LESSON[step === 0 || step === 1 ? step : 4]], button: "🚀 Birinchi dars" };
  if (step === 1 && streak > 1) return { choices: STREAK, button: "🔥 Seriyani saqlash" };
  return { choices: AWAY[step], button: "🐪 Darsga qaytish" };
}

export function writeReminder(occasion: Occasion): Message {
  const { step, streak, name, isFirst, turn } = occasion;
  const { choices, button } = choose(occasion);
  const { sticker, text } = choices[turn % choices.length];
  // Not in the last one, after which nothing comes any more
  const saysHowToStop = step !== 14 && (isFirst || step >= 4);
  return {
    sticker,
    // The name as a function, because "$" would mean something in a text
    text: text.replace("{, name}", () => name && `, ${name}`).replace("{streak}", String(streak)) + (saysHowToStop ? HOW_TO_STOP : ""),
    button,
  };
}
