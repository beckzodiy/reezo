// All texts about classes in one place, so that another language only needs another copy of this list.
import { CLASS_LEAST, CLASS_MOST, CLASS_NAME, CLASS_PRIZE, CLASS_PRIZE_LEAST } from "@/lib/classes";
import { formatXp } from "../progress";

const HOUR_MS = 60 * 60 * 1000;

export const C = {
  title: "Sinflar jangi",
  /** On the first page */
  open: "Sinflar jangi",
  openText: "Sinfdoshlaringizni yig'ing, eng kuchli sinf yutadi",
  prize: `+${CLASS_PRIZE} QCOIN`,
  week: (xp: number, members: number) => `Bu hafta ${formatXp(xp)} XP · ${members} o'quvchi`,

  heading: "Sinfingiz eng kuchlimi?",
  text: "Sinf oching va havolani sinfdoshlaringizga yuboring. Hafta oxirida eng ko'p XP yig'gan sinf yutadi.",
  name: "Sinf nomi",
  example: "Masalan: 9-A, 25-maktab",
  length: CLASS_NAME,
  found: "Sinf ochish",
  founded: "Sinf ochildi! Endi sinfdoshlaringizni chaqiring",

  invited: (name: string) => `“${name}” sinfiga qo'shilasizmi?`,
  members: (members: number, xp: number) => `${members} o'quvchi · bu hafta ${formatXp(xp)} XP`,
  leaves: (name: string) => `Hozir “${name}” sinfidasiz. Qo'shilsangiz, undan chiqasiz.`,
  join: "Qo'shilish",
  joined: "Sinfga qo'shildingiz!",
  later: "Keyinroq",
  gone: "Bu sinf endi yo'q. O'zingiz sinf oching!",

  place: (place: number) => `${place}-o'rin`,
  /** While too few have learned this week */
  missing: (learners: number) => `Yana ${CLASS_LEAST - learners} ta sinfdosh dars qilsa, sinfingiz jangga kiradi`,
  xp: (xp: number) => `${formatXp(xp)} XP`,
  left: (ms: number) => {
    const hours = Math.floor(ms / HOUR_MS);
    if (hours < 1) return "Hafta tugashiga 1 soatdan kam qoldi";
    return hours < 24 ? `Hafta tugashiga ${hours} soat qoldi` : `Hafta tugashiga ${Math.floor(hours / 24)} kun qoldi`;
  },
  share: "Sinfdoshlarni chaqirish",
  message: (name: string) => `“${name}” sinfiga qo'shil! 🏫 Qooduqda sinflar ingliz tili bo'yicha bellashyapti, bizga sening XP'ing kerak! 🐪`,
  study: "Dars qilish",
  first: "Birinchi darsni boshlash",

  classmates: (members: number) => `Sinfdoshlar (${members})`,
  me: "Siz",
  head: "Sinf boshlig'i",
  all: "Hammasini ko'rsatish",
  remove: (name: string) => `${name}ni sinfdan chiqarish`,
  removeAsk: (name: string) => `${name} sinfdan chiqarilsinmi?`,
  removeYes: "Chiqarish",

  best: "Shu haftaning eng kuchlilari",
  nobody: `Bu hafta hali hech bir sinf jangga kirmadi. Kerakli ${CLASS_LEAST} o'quvchini birinchi bo'lib yig'ing!`,
  winner: (name: string, xp: number) => `O'tgan hafta g'olibi: “${name}”, ${formatXp(xp)} XP`,
  /** For admins */
  deleteAsk: (name: string) => `“${name}” o'chirilsinmi?`,
  deleteText: "Sinf hamma o'quvchisi bilan yopiladi. O'quvchilarning XP va QCOIN'lari qoladi.",
  deleteYes: "O'chirish",
  deleted: "Sinf o'chirildi",

  rules: "Qoidalar",
  learning: "Faqat darslar va mashqlar hisoblanadi",
  learningText: "Sinfga qo'shilganingizdan keyin yig'gan XP'ingiz sinfga ham qo'shiladi, o'zingizdan kamaymaydi",
  start: `Kamida ${CLASS_LEAST} o'quvchi`,
  startText: `Haftada shuncha sinfdosh dars qilsa, sinf jangga kiradi. Bitta sinfda ko'pi bilan ${CLASS_MOST} o'quvchi`,
  reward: `G'olib sinfda har kimga ${CLASS_PRIZE} QCOIN`,
  rewardText: `Shu hafta sinfga kamida ${CLASS_PRIZE_LEAST} XP olib kelgan bo'lsa`,
  time: "Har dushanba yangidan boshlanadi",
  friends: "Yangi o'quvchi do'stingiz ham hisoblanadi",
  friendsText: "Havolangiz bilan Qooduqqa birinchi marta kirgan har sinfdosh uchun taklif sovg'alari ham beriladi",

  leave: "Sinfdan chiqish",
  leaveAsk: (name: string) => `“${name}” sinfidan chiqasizmi?`,
  leaveText: "Yig'gan XP'ingiz sinfda qoladi. Havola orqali yana qaytishingiz mumkin.",
  leaveYes: "Chiqish",
};
