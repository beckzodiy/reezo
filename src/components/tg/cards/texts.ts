// All texts of the cards in one place, so that another language only needs another copy of this list.

export const C = {
  title: "Flashcards",
  about: "So'zni ko'ring, ma'nosini eslang, keyin kartani aylantiring. Bu yerda yurak ketmaydi.",
  known: (done: number, all: number) => `${done} / ${all} so'zni bilasiz`,
  unit: (n: number, words: number) => `${n}-bo'lim · ${words} so'z`,
  allKnown: "Hammasi yodda",
  xp: (xp: number, left: number) => `Har bir to'plam uchun +${xp} XP. Bugun yana ${left} tasiga beriladi.`,
  enough: (perDay: number) => `Bugungi ${perDay} ta to'plam uchun XP oldingiz. Ertaga yana beriladi!`,
  isPaid: "Bu to'plam uchun bugun XP oldingiz. Ertaga yana beriladi!",

  tap: "Aylantirish uchun bosing",
  flip: "Tarjimasini ko'rish",
  again: "Takrorlayman",
  knows: "Bilaman",
  swipe: "Kartani o'ngga suring: bilaman. Chapga: takrorlayman.",

  finished: "Kartalar tugadi!",
  hard: "Yana bir qarab qo'ying",
  repeat: "Yana bir marta",
  close: "Tayyor",
};
