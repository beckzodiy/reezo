// All texts about duels in one place, so that another language only needs another copy of this list.
import { CALL_DAYS, DUEL_DAYS, DUEL_LEAST } from "@/lib/duels";
import { SHIELD_NAME } from "@/lib/streak";

const HOUR_MS = 60 * 60 * 1000;

export const D = {
  title: "Duel",
  me: "Siz",
  open: "Do'st bilan duel",
  openText: `${DUEL_DAYS} kunda kim ko'proq XP yig'adi?`,

  /** How much time is left */
  left: (ms: number) => {
    const hours = Math.floor(ms / HOUR_MS);
    if (hours < 1) return "1 soatdan kam qoldi";
    return hours < 24 ? `${hours} soat qoldi` : `${Math.floor(hours / 24)} kun ${hours % 24} soat qoldi`;
  },
  ahead: (xp: number) => `Siz ${xp} XP oldindasiz`,
  behind: (name: string, xp: number) => `${name} ${xp} XP oldinda`,
  even: "Hozircha teng",
  study: "Dars qilish",
  score: (name: string, mine: number, theirs: number) => `Siz ${mine} XP, ${name} ${theirs} XP`,

  leave: "Dueldan chiqish",
  leaveAsk: "Dueldan chiqasizmi?",
  leaveText: (name: string) => `Shunda ${name} yutadi, sizga esa qalqon berilmaydi. Yig'gan XP'ingiz o'zingizda qoladi.`,
  leaveYes: "Ha, chiqaman",
  hasLeft: "Dueldan chiqdingiz",

  over: "Duel tugadi",
  see: "Natijani ko'rish",
  won: "Siz yutdingiz!",
  lost: (name: string) => `Bu safar ${name} oldinda bo'ldi`,
  drawn: "Durang!",
  /** The other one has left */
  wonAlone: (name: string) => `${name} dueldan chiqdi. Siz yutdingiz!`,
  got: `Sovg'angiz: ${SHIELD_NAME}. U seriyangizni bir kun saqlab qoladi`,
  noPrize: `Sovg'a uchun kamida ${DUEL_LEAST} XP kerak edi`,
  lostText: "Keyingi hafta albatta yutasiz. Revansh qilamizmi?",
  again: "Revansh",
  close: "Yopish",

  heading: "Do'stingiz bilan bellashing",
  text: `${DUEL_DAYS} kun ichida kim ko'proq dars qilib, ko'proq XP yig'sa, o'sha yutadi.`,
  invite: "Do'stni chaqirish",
  find: "Qooduqdan topish",
  message: `Men bilan ${DUEL_DAYS} kunlik duelga chiqasanmi? ⚔️ Kim ko'proq dars qilsa, o'sha yutadi! 🐪`,

  calls: "Sizni chaqirishdi",
  called: (name: string) => `${name} sizni duelga chaqirdi`,
  look: "Ko'rish",
  accept: "Qabul qilish",
  decline: "Rad etish",
  started: "Duel boshlandi!",
  gone: (name: string | undefined) => `${name ? `${name}: b` : "B"}u taklif endi amal qilmaydi. O'zingiz chaqiring!`,

  sent: "Taklifingiz",
  waits: (name: string) => `${name} javobini kutyapmiz`,
  takeBack: "Qaytarib olish",
  isSent: (name: string) => `Taklif yuborildi: ${name}`,

  rules: "Qoidalar",
  learning: "Faqat darslar va mashqlar hisoblanadi",
  learningText: "Bonus, hikoya, kanal va do'stlardan kelgan XP qo'shilmaydi",
  reward: `G'olibga ${SHIELD_NAME}`,
  rewardText: `Kamida ${DUEL_LEAST} XP yig'gan bo'lsa. Durang bo'lsa, ikkalangizga ham`,
  time: `Qabul qilingan paytdan roppa-rosa ${DUEL_DAYS} kun`,
  timeText: `Bir vaqtda bitta duel. Taklif ${CALL_DAYS} kun amal qiladi`,

  /** On the profile of another student */
  call: "Duelga chaqirish",
  running: "Duelingiz ketyapti",
  ask: (name: string) => `${name} bilan duel`,
  askText: `${DUEL_DAYS} kunda kim ko'proq dars qilsa, o'sha “${SHIELD_NAME}” yutadi. Duel taklif qabul qilingach boshlanadi.`,
  yes: "Chaqirish",
};
