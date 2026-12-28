// All Uzbek texts of ELEVEL. As few words as possible: what belongs to the exam is in English, as in the exam.

import { MOCK_FRIENDS } from "@/lib/mock";
import { FREE_DAYS, MOST_FREEZES, NAME_LENGTH, PREMIUM_CHECKS, SHOWN_WEEKS } from "@/lib/ielts";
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

  start: "Boshlash",
  next: "Davom etish",
  clear: "Tushunarli",
  days: (n: number) => `${n} kun`,
  count: (n: number) => `${n} ta`,

  tabs: { home: "Asosiy", stats: "Statistika", rating: "Reyting", profile: "Profil" },

  home: {
    mock: "Tugatganga sertifikat",
    running: "Imtihonga qaytish",
    speaking: "Speaking qoldi",
  },

  goal: {
    title: "Maqsad band",
    ask: "Maqsadingiz qaysi band?",
    day: "Imtihon kuni",
    noDay: "Belgilanmagan",
    clear: "Sanani olib tashlash",
    save: "Tayyor",
  },

  gain: {
    week: "Bu hafta",
    again: "Bugun XP olingan",
    place: (place: number) => `Ligada ${place}-o'rin`,
    higher: (place: number) => `${place}-o'ringa chiqdingiz`,
    streak: "Seriya",
    longer: "Seriya o'sdi",
  },

  stats: {
    none: "Hali ma'lumot yo'q",
    noneText: "1 ta mashq qiling, seriya boshlanadi.",
    streak: "kunlik seriya",
    isDone: "Bugun bajarildi",
    toDo: "Bugun 1 ta mashq qiling",
    weekdays: ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"],
    done: "Mashq",
    time: "Vaqt",
    right: "To'g'ri javob",
    best: "Eng uzun seriya",
    minutes: "daq",
    hours: "soat",
    activity: "Faollik",
    weeks: `${SHOWN_WEEKS} hafta`,
    exercises: (n: number) => `${n} ta mashq`,
    few: "Kam",
    many: "Ko'p",
  },

  rating: {
    league: (name: string) => `${name} ligasi`,
    own: "Sizning ligangiz",
    left: (students: number, ms: number) => {
      const hours = Math.max(1, Math.ceil(ms / 3_600_000));
      return `${students} kishi, ${hours < 24 ? "" : `${Math.floor(hours / 24)} kun `}${hours % 24} soat qoldi`;
    },
    next: "Keyingi liga",
    below: "Siz bundan yuqoridasiz",
    above: "Hali oldinda",
    me: "Siz",
    up: "Yuqori ligaga",
    down: "Quyi ligaga",
    closed: (students: number) => `Ligalar ${students} kishida ochiladi`,
    active: (n: number, students: number) => `Bu hafta mashq qilganlar: ${n} / ${students}`,
    none: "Hali guruh yo'q",
    noneText: "1 ta mashq qiling, darajangizga yaqin guruhga kirasiz.",
    rules: "Liga qoidasi",
    rulesText: "Haftalik XP bo'yicha. Guruhda bandi yaqin o'quvchilar.",
    columns: ["Faol kishi", "Yuqoriga", "Pastga"],
    fewer: "10 dan kam",
    top: (n: number) => (n === 1 ? "1-o'rin" : `top ${n}`),
    last: (n: number) => (n ? `oxirgi ${n}` : "hech kim"),
    lastPart: "oxirgi 20%",
    ended: (place: number) => `Hafta yakuni: ${place}-o'rin`,
  },

  sheets: { goal: "Maqsad band", mock: "Mock exam", premium: "Premium", freeze: "Seriyani asrash", certificates: "Sertifikatlar", rules: "Liga qoidasi", help: "Yordam va to'lovlar" },

  profile: { reminds: "Eslatmalar", vibration: "Vibratsiya" },

  freeze: {
    title: "Seriyani asrash",
    text: "1 kun mashq qilmasangiz ham seriya saqlanadi.",
    left: (n: number) => `Sizda: ${n} ta.`,
    most: MOST_FREEZES,
    buy: "1 ta olish:",
  },

  help: {
    title: "Yordam va to'lovlar",
    text: "Botga /paysupport yozing. To'lov sanasi va raqamini yuboring, javob beramiz.",
    open: "Botni ochish",
  },

  pay: { waiting: "To'lov tekshirilmoqda. Bir daqiqada ochiladi." },

  certificate: {
    title: "Sertifikat",
    all: "Sertifikatlar",
    get: "Sertifikat olish",
    open: "Sertifikatni ochish",
    none: "Hali sertifikat yo'q",
    noneText: "Mock examni tugating va oling.",
    sample: "Sertifikat namunasi",
    sampleText: "Namuna. Haqiqiysi mock exam tugagach beriladi.",
    name: "Ism va familiya",
    wrongName: `Ismni harflar bilan yozing, ko'pi bilan ${NAME_LENGTH} ta`,
    privacy: "Keyin o'zgarmaydi. QR kodni skanerlagan odam ism va bandlarni ko'radi.",
    toStory: "Storyga qo'yish",
    toChat: "Chatga yuborish",
    draws: "Tayyorlanmoqda…",
    story: "ELEVEL mock test. Not an official IELTS result.",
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
    length: (minutes: number) => `4 bo'lim, taxminan ${Math.floor(minutes / 60)} soat ${minutes % 60} daqiqa`,
    points: ["Haqiqiy imtihon tartibi", "Band va izohlar", "ELEVEL sertifikati"],
    open: "Ochish:",
    isOpen: "Ochiq",
    leaving: "1 ta imtihon uchun. Boshlab chiqib ketsangiz, qaytarilmaydi.",
    rules: (days: number) => [`Chiqib ketsangiz, ${days} kunga bloklanasiz.`, "Audio bir marta eshitiladi.", "Pauza yo'q."],
    start: "Boshlash",
    trial: "Admin uchun: ko'rib chiqish, blok yo'q.",
    friends: (n: number) => `${MOCK_FRIENDS} ta do'st chaqirish: ${Math.min(n, MOCK_FRIENDS)}/${MOCK_FRIENDS}`,
    invite: "Do'st chaqirish",
    premium: `Premium: ${PREMIUM_STARS} Stars, 30 kun`,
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
    list: ["Mock exam: darhol ochiq", `Writing va Speaking: kuniga ${PREMIUM_CHECKS} ta AI baho`, `Seriyani asrash: oyiga ${MOST_FREEZES} ta`, "Qooduqda ham ishlaydi"],
    about: `30 kun, ≈ ${PREMIUM_PRICE}. Istalgan payt bekor qilinadi.`,
    buy: "Olish:",
    active: (until: string) => `Faol: ${until} gacha`,
    until: (until: string) => `${until} gacha`,
  },

  invite: "ELEVEL'da IELTS'ga birga tayyorlanamiz: mashqlar, mock exam va haftalik ligalar.",
};
