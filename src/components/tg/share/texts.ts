// All texts of the pictures to share in one place, so that another language only needs another copy of this list.
import type { Period } from "@/lib/periods";
import { formatXp } from "../progress";

const PERIOD: Record<Period, string> = { week: "Haftalik reyting", month: "Oylik reyting", all: "Umumiy reyting" };

export const K = {
  title: "Natijani ulashish",
  story: "Hikoyaga qo'yish",
  chat: "Do'stga yuborish",
  onPhone: "Hikoya faqat telefondagi yangi Telegram'da ochiladi",
  failed: "Rasm chizilmadi. Qayta urinib ko'ring.",
  about: "Rasmdagi kod va havola sizning taklifingiz: qo'shilgan har do'st hisobingizga yoziladi.",
  /** Of the picture, for those who can't see it */
  picture: "Natijangiz bilan rasm",
  level: "Darajam",
  streak: "Seriyam",

  /** In the ranking */
  top: (place: number) => `Siz ${place}-o'rindasiz!`,
  topText: "Natijani ulashing",
  /** On other buttons */
  share: "Natijani ulashish",
  mine: "Natijam bilan rasm",
  mineText: "Hikoya yoki chat uchun, ichida havolangiz bor",

  card: {
    place: { eyebrow: (period: Period) => PERIOD[period], big: (place: number) => `${place}-o'rin`, small: (xp: number) => `${formatXp(xp)} XP` },
    mock: { eyebrow: "IELTS mock natijam", small: "Umumiy ball" },
    level: { eyebrow: "Ingliz tili darajam", small: (lessons: number, xp: number) => `${lessons} dars · ${formatXp(xp)} XP` },
    streak: { eyebrow: "Uzluksiz o'qiyapman", big: (days: number) => `${days} kun`, small: (xp: number) => `${formatXp(xp)} XP` },
    join: "Menga qo'shil!",
    scan: "Kamerani kodga tut",
  },
};
