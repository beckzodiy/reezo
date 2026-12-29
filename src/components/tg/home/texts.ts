// All texts of the page with the exercises, of the streak and of the bonus in one place, so that another language only needs
// another copy of this list.
import { CHANNEL_XP, OPEN_CHANNEL } from "@/lib/openChannel";
import { BONUS_STEP, PREMIUM_BONUS_STEP } from "@/lib/premium";
import { EARLY_GIFT } from "@/lib/referrals";
import { BOT_NAME } from "@/lib/story";
import { SHIELD_NAME } from "@/lib/streak";

export const H = {
  profile: "Profil",

  cards: { title: "Flashcards", text: "So'z kartochkalari" },
  film: { title: "Film Dictation", text: "Eshitib yozish" },

  goal: {
    title: "Kunlik maqsad",
    change: "Kunlik maqsadni o'zgartirish",
    left: (xp: number) => `Maqsadgacha yana ${xp} XP`,
    reached: "Bugungi maqsad bajarildi!",
  },
  bonus: {
    title: "Kunlik bonus",
    text: "Seriya uzaysa, bonus ham ortadi",
    take: (xp: number) => `+${xp} XP`,
    /** On the map */
    button: (xp: number) => `Bonus: +${xp} XP`,
    taken: (xp: number, tomorrow: number) => `Bonus olindi: +${xp} XP. Ertaga: +${tomorrow} XP`,
  },
  /** The daily task to be in the open channel */
  channel: {
    title: "Kanalimizga qo'shiling",
    text: `${OPEN_CHANNEL} a'zolariga har kuni`,
    take: `+${CHANNEL_XP} XP`,
    taken: `Kanal uchun olindi: +${CHANNEL_XP} XP`,
    out: "Siz hali kanalda emassiz. Qo'shiling va shu yerga qayting.",
  },
  /** The daily task to post the video of Bo'ta */
  story: {
    title: "Hikoya joylang",
    text: "Bo'taning bugungi videosi bilan",
    take: (xp: number) => `+${xp} XP`,
    taken: (xp: number) => `Hikoya uchun olindi: +${xp} XP`,
    deleted: (xp: number) => `Hikoya o'chirildi: −${xp} XP. Ertaga yana joylashingiz mumkin`,
    about: (xp: number) =>
      `Bo'taning bugungi videosini Telegram hikoyangizga joylang va +${xp} XP oling. Matndagi ${BOT_NAME} yozuvi va taklif havolangiz joyida qolsin.`,
    post: "Hikoyaga joylash",
    waits: "Joyladingizmi? Hikoyangizni qidiryapman…",
    help: `Hali ko'rinmadi. Hikoyangizni oching, "Ulashish" tugmasini bosing va uni ${BOT_NAME} ga yuboring.`,
    toBot: "Botni ochish",
    bot: `https://t.me/${BOT_NAME.slice(1)}`,
    again: "Qayta joylash",
    later: "Keyinroq",
    thanks: (xp: number) => `+${xp} XP!`,
    seen: "Hikoyangizni ko'rdim, rahmat! Ertaga boshqa video bo'ladi.",
    good: "Zo'r!",
    onPhone: "Hikoya faqat telefondagi Telegramdan joylanadi. Ilovani telefonda oching yoki Telegramni yangilang.",
  },

  more: "Yana mashqlar",
  day: "Bugun",
  videoTitle: "Video darslar",
  total: (xp: string) => `Jami ${xp} XP`,
  rating: "Reytingdagi o'rningizni ko'ring",
  videos: {
    text: "Yopiq kanal",
    premium: "Premium",
    about: "Video darslarimiz yopiq Telegram kanalda. U faqat Premium o'quvchilar uchun.",
    note: "Premium tugasa, bot kanaldan chiqaradi. Yangilasangiz, yana kira olasiz.",
    open: "Kanalga kirish",
    soon: "Kanal tez orada ochiladi. Birinchilardan bo'lib shu yerda ko'rasiz!",
    failed: "Havolani yuklab bo'lmadi",
    retry: "Qayta urinish",
  },
  mistakes: {
    title: "Xatolar ustida ishlash",
    text: (n: number) => `${n} ta so'z va gap takrorlashni kutmoqda`,
    about: "Avval xato javob bergan so'z va gaplaringizni takrorlaymiz. Bu yerda yurak ketmaydi, to'g'ri javoblar esa ro'yxatdan chiqadi.",
    done: "Xatolar ustida ishladingiz!",
    /** While hearts are missing: before the session, on its button and in the list, and after it */
    heart: {
      about: "Oxirigacha boring, bitta yurak qaytadi!",
      label: "+1 yurak",
      won: (left: number) => `Yurak qaytdi! Endi ${left} ta yurak bor.`,
    },
  },

  invite: {
    title: "Do'stlarni taklif qiling",
    text: "Birinchi do'stdayoq sovg'a, keyin Premium ham",
    /** After the first lesson of whoever has come through an invitation */
    welcome: `${SHIELD_NAME}: do'stingiz taklifi bilan kelganingiz uchun sovg'a!`,
    /** Under the price of Premium */
    free: `Bepul: ${EARLY_GIFT.friends} ta do'st = ${EARLY_GIFT.days} kunlik Premium`,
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
  begun: "Seriyangiz boshlandi!",
  /** Why to come back, on the page after the first lesson of a day */
  tomorrow: {
    title: "Ertaga sizni kutadi",
    bonus: (xp: number) => `+${xp} XP`,
    bonusText: "bonus",
    streak: (days: number) => `${days} kun`,
    streakText: "seriya",
    reminds: "Unutib qo'ysangiz, kechqurun o'zim eslataman.",
  },
  waits: "Bugun hali bo'sh. Bitta mashg'ulot kifoya!",
  start: "Har kuni bitta mashg'ulot qiling, seriyangiz uzayib boradi.",
  bonus: `Har kuni bonusga +${BONUS_STEP} XP, Premium bilan +${PREMIUM_BONUS_STEP} XP`,
  best: (days: number) => `Eng uzun seriya: ${days} kun`,

  shield: SHIELD_NAME,
  shieldText: "Bir kun kelmasangiz, seriyangizni o'zi saqlab qoladi. Birinchi do'stingiz va yutgan duelingiz uchun beriladi.",
  held: (n: number) => `Sizda ${n} ta bor`,
  invite: "Do'st taklif qilish",
  duel: "Duelga chiqish",
  close: "Yopish",
};
