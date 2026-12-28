// All Uzbek texts of the IELTS app. As few words as possible: what belongs to the exam is in English, as in the exam.

import { MOCK_FRIENDS } from "@/lib/mock";
import { FREE_DAYS, PREMIUM_CHECKS } from "@/lib/ielts";
import { PREMIUM_PRICE, PREMIUM_STARS } from "@/lib/premium";

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
export const formatDate = (time: number | string) => {
  const day = new Date(time);
  return `${day.getDate()}-${MONTHS[day.getMonth()]}`;
};

export const NAMES = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking" };

export const T = {
  outside: "Bu ilova Telegramda ochiladi.",
  retry: "Qayta urinish",
  close: "Yopish",
  back: "Orqaga",

  home: {
    target: (band: string) => `Maqsad ${band}`,
    known: (n: number) => `${n}/4 bo'lim`,
    none: "Hali ball yo'q",
    days: (n: number) => (n === 0 ? "Bugun" : `${n} kun`),
    noDay: "Sana",
    mock: "Mock exam",
    running: "Imtihonga qaytish",
    speaking: "Speaking qoldi",
    premium: "Premium",
    settings: "Maqsad va sana",
  },

  goal: {
    title: "Maqsad",
    text: "Suring yoki bosing",
    day: "Imtihon sanasi",
    noDay: "Belgilanmagan",
    clear: "Sanani olib tashlash",
    less: "Kamaytirish",
    more: "Oshirish",
    save: "Tayyor",
  },

  practice: {
    questions: (n: number) => `${n} savol`,
    minutes: (n: number) => `${n} daq`,
    last: "Oxirgi ball",
    task: (index: number) => `Task ${index + 1}`,
    checks: (left: number) => `AI baho: ${left} ta qoldi`,
    checksOwn: (isPremium: boolean) => (isPremium ? "Bugungi AI baholar tugadi" : `Bepul AI baho ${FREE_DAYS} kunda bitta`),
    checksAll: "AI limiti bugunga tugadi. 05:00 dan keyin",
    more: `Premium: kuniga ${PREMIUM_CHECKS} ta`,
    results: "Natijalar",
  },

  paper: {
    leave: "Chiqish",
    leaveTitle: "Chiqasizmi?",
    leaveText: "Javoblar saqlanmaydi.",
    stay: "Davom etish",
    submit: "Topshirish",
    open: (n: number) => `${n} savol javobsiz qoldi.`,
    submitTitle: "Topshirasizmi?",
    once: "Audio bir marta eshitiladi, to'xtatib bo'lmaydi.",
    start: "Boshlash",
    loading: "Yuklanmoqda…",
    listen: "Eshitishni davom ettirish",
  },

  review: {
    right: (right: number, total: number) => `${right} / ${total}`,
    yours: "Sizniki",
    nothing: "Javobsiz",
    proof: "Matnda",
    script: "Audio matni",
    done: "Tayyor",
    note: "Ball taxminiy: bitta qism asosida hisoblangan.",
  },

  writing: {
    task: "Topshiriq",
    answer: "Javob",
    words: (n: number, least: number) => `${n} / ${least} so'z`,
    hint: "Shu yerga yozing",
    check: "Baholash",
    few: (n: number) => `Kamida ${n} so'z kerak`,
    late: "Vaqt tugadi. Yozishni davom ettirsa bo'ladi, imtihonda esa yo'q.",
    reading: "AI o'qiyapti",
    kept: "Matn saqlanib qoladi.",
  },

  speaking: {
    text: "Savolni eshitasiz va inglizcha javob berasiz. Taxminan 7 daqiqa.",
    privacy: "Javoblarni AI baholaydi, keyin ovoz o'chiriladi.",
    start: "Boshlash",
    listen: "Savol",
    prepare: "Tayyorlaning",
    speak: "Gapiring",
    next: "Javob tugadi",
    begin: "Tayyorman",
    sending: "Yuborilmoqda",
    hearing: "AI eshityapti",
    refused: "Mikrofonga ruxsat yo'q. Telefon sozlamalarida Telegram uchun yoqing.",
    missing: "Mikrofon ishlamayapti.",
    tap: "Eshitish",
    mark: "Baholash",
    leaveText: "Yozib olingan javoblar o'chadi.",
  },

  work: {
    waits: "Yarim daqiqacha",
    feedback: "Izoh",
    text: "Matningiz",
    answers: "Javoblaringiz",
    silent: "Javob eshitilmadi",
    note: "AI bahosi taxminiy. Rasmiy IELTS emas.",
    criteria: {
      task: "Task",
      coherence: "Coherence",
      lexical: "Vocabulary",
      grammar: "Grammar",
      fluency: "Fluency",
      pronunciation: "Pronunciation",
    },
  },

  mock: {
    title: "Mock exam",
    minutes: (n: number | string) => `${n} daq`,
    rules: (days: number) => [`Chiqib ketsangiz, ${days} kunga bloklanasiz.`, "Audio bir marta eshitiladi.", "Pauza yo'q."],
    start: "Boshlash",
    trial: "Admin uchun: ko'rib chiqish, blok yo'q.",
    locked: `${MOCK_FRIENDS} ta do'st yoki Premium ochadi`,
    friends: (n: number) => `${Math.min(n, MOCK_FRIENDS)} / ${MOCK_FRIENDS} do'st keldi`,
    invite: "Do'st chaqirish",
    premium: "Premium olish",
    banned: (until: string) => `Imtihondan chiqib ketgansiz. Keyingi urinish: ${until}.`,
    running: "Vaqt ketyapti. Hoziroq qayting.",
    back: "Qaytish",
    waiting: (until: string) => `Speaking qoldi. ${until} gacha topshiring.`,
    speak: "Speaking",
    none: "Hamma variantlarni topshirdingiz. Yangisi tez orada.",
    results: "Natijalar",
    marking: "Tekshirilmoqda",
    missed: "Speaking topshirilmagan",
    trialMark: "sinov",
    rights: (rights: number[]) => `${rights.reduce((sum, n) => sum + n, 0)} / 40`,
    note: "Rasmiy IELTS emas. Ball taxminiy.",
  },

  premium: {
    title: "Premium",
    list: [
      ["Mock exam", "Darhol ochiq"],
      ["Writing va Speaking", `Kuniga ${PREMIUM_CHECKS} ta AI baho`],
      ["Qooduq", "O'sha obuna u yerda ham"],
    ],
    price: `${PREMIUM_STARS} Stars`,
    about: `≈ ${PREMIUM_PRICE}, 30 kun. Istalgan payt bekor qilinadi.`,
    buy: "Olish",
    active: (until: string) => `Faol: ${until} gacha`,
    waiting: "To'lov tekshirilmoqda. Bir daqiqada ochiladi.",
  },

  invite: "IELTS'ga birga tayyorlanamiz: mock exam, Writing va Speaking uchun AI baho.",
};
