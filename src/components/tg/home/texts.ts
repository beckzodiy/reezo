// All texts of the first page in one place, so that another language only needs another copy of this list.
import { MAX_SHIELDS } from "@/lib/streak";

export const H = {
  profile: "Profil",
  streakOf: (days: number) => `${days} kun ketma-ket`,
  xpOf: (xp: number) => `${xp} XP, reytingni ochish`,

  next: "Keyingi dars",
  start: "Boshlash",
  go: "Davom etish",
  repeat: "Darslarni takrorlash",
  unit: (n: number) => `${n}-bo'lim`,
  video: "Video dars",

  goal: {
    title: "Kunlik maqsad",
    change: "Kunlik maqsadni o'zgartirish",
    left: (xp: number) => `Maqsadgacha yana ${xp} XP`,
    reached: "Bugungi maqsad bajarildi!",
  },
  bonus: {
    title: "Kunlik bonus",
    text: "Har kuni bir marta beriladi",
    take: (xp: number) => `+${xp} XP`,
    taken: (xp: number) => `Bonus olindi: +${xp} XP`,
  },
  toTree: "Ko'rish",
  chest: {
    title: (n: number) => `${n} ta sandiq kutmoqda`,
    text: "Ichida daraxtingizga sovg'a bor",
    open: "Ochish",
  },

  course: "Butun kursni ko'rish",
  exercises: "Mashqlar",
  videos: (n: number) => (n ? `${n} ta dars` : "Hozircha yo'q"),
  best: (score: number) => `Natija: ${score}%`,
  mistakes: {
    title: "Xatolar ustida ishlash",
    text: (n: number) => `${n} ta so'z va gap takrorlashni kutmoqda`,
    about: "Avval xato javob bergan so'z va gaplaringizni takrorlaymiz. Bu yerda yurak ketmaydi, to'g'ri javoblar esa ro'yxatdan chiqadi.",
    done: "Xatolar ustida ishladingiz!",
  },

  week: {
    title: "Haftalik natija",
    lessons: "mashg'ulot",
    xp: "XP",
    days: "kun",
    last: (lessons: number, xp: string, days: number) => `O'tgan hafta: ${lessons} mashg'ulot, ${xp} XP, ${days} kun`,
    empty: "Yangi hafta, yangi imkoniyat! Birinchi qadam sizdan.",
    first: "Ajoyib boshlanish! Shu zayilda davom eting.",
    better: (xp: number) => `O'tgan haftadan ${xp} XP ko'p. Zo'r ketyapsiz!`,
    same: "O'tgan haftaga yetib oldingiz! Endi undan o'tamizmi?",
    less: (xp: number) => `O'tgan haftaga yetish uchun ${xp} XP qoldi. Uddalaysiz!`,
  },
};

const DAYS = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

export const S = {
  open: "Seriyangizni ko'rish",
  days: DAYS,
  marks: { done: "o'rgandingiz", saved: "qalqon saqladi", none: "" },
  title: (days: number) => (days ? `${days} kun ketma-ket` : "Seriyani bugun boshlang"),
  today: "Bugun ham o'rgandingiz. Barakalla!",
  waits: "Bugungi kun hali bo'sh. Bitta mashg'ulot kifoya!",
  start: "Har kuni bitta mashg'ulot qiling, seriyangiz uzayib boradi.",
  best: (days: number) => `Eng uzun seriya: ${days} kun`,

  shield: "Muz qalqon",
  shieldText: "Bir kun kelmasangiz, seriyangizni o'zi saqlab qoladi.",
  held: (n: number) => `Sizda ${n} ta bor (ko'pi bilan ${MAX_SHIELDS} ta)`,
  buy: (price: number) => `Bitta olish: ${price} QCOIN`,
  full: "Ikkala joy ham band",
  poor: (missing: number) => `Yana ${missing} QCOIN kerak`,
  howTo: "QCOIN qanday topiladi?",
  bought: "Muz qalqon tayyor. Seriyangiz himoyada!",
  close: "Yopish",
};
