// All Uzbek texts of the IELTS mock exam. What stands on the papers themselves is in English, as in the real exam.

import { getBanDays, MOCK_FRIENDS, MOST_AWAY_MS, SPEAK_WITHIN_DAYS, VOICE_KEPT_DAYS } from "@/lib/mock";
import { PREMIUM_STARS } from "@/lib/premium";

const AWAY_SECONDS = MOST_AWAY_MS / 1000;
const pad = (n: number) => String(n).padStart(2, "0");
const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

/** "3-yanvar, 14:05" */
export function formatDay(time: number): string {
  const day = new Date(time);
  return `${day.getDate()}-${MONTHS[day.getMonth()]}, ${pad(day.getHours())}:${pad(day.getMinutes())}`;
}

export const M = {
  title: "Mock Exam",
  failed: "Imtihon ma'lumotlari ochilmadi. Internetni tekshirib, qayta urinib ko'ring.",
  retry: "Qayta urinish",

  about: {
    name: "IELTS Mock",
    kind: "Academic",
    text: "Haqiqiy IELTS tartibida: o'sha vaqt, o'sha qoidalar, tanaffussiz.",
    parts: {
      listening: { name: "Listening", text: "4 qism, 40 savol" },
      reading: { name: "Reading", text: "3 matn, 40 savol" },
      writing: { name: "Writing", text: "2 topshiriq" },
      speaking: { name: "Speaking", text: "3 qism" },
    },
    minutes: (n: number | string) => `${n} daq.`,
    speakingMinutes: "11–14",
    note: `Speaking'ni o'sha kuni yoki ${SPEAK_WITHIN_DAYS} kun ichida topshirasiz.`,
  },

  rules: {
    title: "Qoidalar",
    list: (leaves: number) => [
      "Boshlangan imtihonni to'xtatib bo'lmaydi. Vaqt faqat soat bo'yicha yuradi.",
      `Chiqib ketsangiz, imtihon bekor bo'ladi va ${getBanDays(leaves)} kunga bloklanasiz.${leaves === 0 ? ` Keyingi safar: ${getBanDays(1)} kunga.` : ""}`,
      `Boshqa ilovaga o'tish ham chiqish hisoblanadi: hammasi bo'lib ${AWAY_SECONDS} soniyadan oshmasin.`,
      "Audio faqat bir marta eshittiriladi.",
      "Writing va Speaking'ni sun'iy intellekt IELTS mezonlari bo'yicha baholaydi.",
      "XP berilmaydi, yurak ham ketmaydi. Faqat IELTS balli.",
    ],
    trial: "Siz o'qituvchi yoki adminsiz: bu faqat ko'rib chiqish. Bloklanmaysiz va bo'limlarni o'tkazib yubora olasiz.",
  },

  open: "Imtihonga kirish",
  length: (hours: number, minutes: number) => `Taxminan ${hours} soat ${minutes} daqiqa vaqt ajrating.`,

  locked: {
    title: "Imtihon hali yopiq",
    text: `Ochish uchun ${MOCK_FRIENDS} ta do'stingizni taklif qiling yoki Premium oling.`,
    friends: (n: number) => `${Math.min(n, MOCK_FRIENDS)} / ${MOCK_FRIENDS} do'st`,
    invite: "Do'st taklif qilish",
    premium: `Premium olish: ${PREMIUM_STARS} ⭐`,
  },

  banned: {
    title: "Siz bloklangansiz",
    text: (until: string) => `Imtihonni tugatmasdan chiqib ketgansiz. Keyingi urinish: ${until}.`,
    next: (days: number) => `Yana chiqib ketsangiz, blok ${days} kun bo'ladi. Ilovaning qolgan bo'limlari ochiq.`,
  },

  none: {
    title: "Siz bor imtihonni topshirdingiz",
    text: "Savollarni bilgan holda qayta topshirish adolatli ball bermaydi. Yangi variant qo'shilganda shu yerda ochiladi.",
  },

  running: {
    title: "Imtihoningiz davom etyapti!",
    text: "Vaqt ketyapti. Hoziroq qaytmasangiz, imtihon bekor bo'ladi.",
    go: "Imtihonga qaytish",
    late: "Qaytish vaqti o'tib ketdi",
  },

  waiting: {
    title: "Speaking qoldi",
    text: (until: string) => `Uni ${until} gacha topshiring. O'tib ketsa, umumiy ball chiqmaydi.`,
    go: "Speaking'ga kirish",
  },

  results: {
    title: "Natijalar",
    candidate: (number: number) => `Nomzod ${number}`,
    trial: "sinov",
    overall: "Umumiy",
    marking: "Tekshirilmoqda",
    missed: "Topshirilmagan",
    noOverall: "Speaking topshirilmagani uchun umumiy ball chiqmaydi.",
    later: "Writing va Speaking'ni sun'iy intellekt IELTS mezonlari bo'yicha tekshiradi. Natija chiqqanda bot xabar beradi.",
    more: "Batafsil",
    less: "Yopish",
    rights: (rights: number[]) => `${rights.reduce((sum, n) => sum + n, 0)} / 40 to'g'ri (qismlar: ${rights.join(", ")})`,
    task: (n: number) => `Task ${n}`,
    note: "Izoh",
    criteria: {
      task: "Topshiriqni bajarish",
      coherence: "Izchillik va bog'lanish",
      lexical: "So'z boyligi",
      grammar: "Grammatika",
      fluency: "Ravonlik va izchillik",
      pronunciation: "Talaffuz",
    },
  },

  practice: {
    title: "Tayyorgarlik",
    name: "Mashq testlari",
    text: "IELTS Reading va qisqa sinov. Istagancha, XP bilan.",
  },

  notOfficial: "Bu Qooduq mock imtihoni. U rasmiy IELTS emas va sertifikat bermaydi, ball esa taxminiy.",

  ready: {
    steps: ["Tayyorgarlik", "Ovoz", "Qoidalar"],
    title: "Boshlashdan oldin",
    list: (time: string) => [
      `${time} Hech kim xalaqit bermaydigan joy toping.`,
      "Quloqchin taqing: Listening bir marta eshittiriladi.",
      "Telefonni quvvatlang va zaryadga ulab qo'ying.",
      "“Bezovta qilinmasin” (Do Not Disturb) rejimini yoqing: qo'ng'iroq ham imtihondan chiqaradi.",
      "Qog'oz va ruchka oling, qoralama yozish mumkin. Lug'at va tarjimon mumkin emas.",
    ],
    screen: "Telefoningiz ekranni o'zi o'chirib qo'yishi mumkin. Sozlamalarda avtomatik bloklashni o'chiring (iPhone: Display & Brightness → Auto-Lock → Never).",
    loading: (percent: number) => `Audio yuklanmoqda: ${percent}%`,
    loaded: "Audio yuklandi",
    loadFailed: "Audio yuklanmadi",
    next: "Davom etish",
  },

  sound: {
    title: "Ovozni tekshiring",
    text: "Tugmani bosing va ovoz balandligini telefon tugmalari bilan sozlang. Imtihon paytida audioni to'xtatib bo'lmaydi.",
    play: "Eshitib ko'rish",
    heard: "Ha, yaxshi eshitilyapti",
  },

  start: {
    title: "Bu jiddiy",
    agree: (days: number) => `Qoidalarni o'qidim. Imtihondan chiqsam, ${days} kunga bloklanishimni bilaman.`,
    agreeTrial: "Bu ko'rib chiqish ekanini bilaman.",
    go: "Imtihonni boshlash",
    note: "Tugmani bosishingiz bilan Listening boshlanadi.",
  },

  leaving: {
    label: "Imtihondan chiqish",
    title: "Imtihondan chiqmoqchimisiz?",
    text: (days: number) => `Imtihon bekor bo'ladi, javoblaringiz tekshirilmaydi va ${days} kunga bloklanasiz.`,
    trial: "Bu ko'rib chiqish edi, shuning uchun bloklanmaysiz.",
    stay: "Imtihonda qolish",
    go: "Baribir chiqaman",
  },

  away: {
    title: "Imtihondan chiqib ketdingiz",
    text: (seconds: number) => `Yana jami ${seconds} soniya chiqib ketsangiz, imtihon bekor bo'ladi va bloklanasiz.`,
    go: "Davom etaman",
  },

  offline: "Internet yo'q. Davom eting, javoblar telefonda saqlanyapti. Ilovani yopmang!",

  left: {
    title: "Imtihon bekor bo'ldi",
    text: (until: string) => `Siz imtihonni tugatmasdan chiqib ketdingiz. Keyingi urinish: ${until}.`,
    trial: "Ko'rib chiqish tugadi.",
  },
  elsewhere: {
    title: "Imtihon boshqa joyda ochildi",
    text: "U endi o'sha sahifada davom etadi.",
  },
  written: {
    title: "Uchala qism topshirildi",
    text: (until: string) => `Endi Speaking qoldi. Uni hozir yoki ${until} gacha topshirishingiz mumkin. Bu orada ilovadan bemalol foydalaning.`,
    now: "Hozir topshiraman",
    later: "Keyinroq",
  },
  finished: {
    title: "Imtihon tugadi",
    text: "Barakalla, oxirigacha yetib keldingiz! Writing va Speaking'ni sun'iy intellekt tekshiradi, natija chiqqanda bot xabar beradi.",
  },
  close: "Yopish",

  speaking: {
    title: "Speaking",
    text: "Imtihon oluvchi savol beradi, siz inglizcha javob berasiz. Savol matni ekranda chiqmaydi, xuddi haqiqiy imtihondagidek.",
    list: [
      "1-qism: o'zingiz haqingizda qisqa savollar, 4–5 daqiqa.",
      "2-qism: kartochkadagi mavzu. 1 daqiqa tayyorlanasiz, 1–2 daqiqa gapirasiz.",
      "3-qism: shu mavzuda chuqurroq savollar, 4–5 daqiqa.",
      "Boshlangandan keyin chiqib bo'lmaydi: qoidalar o'sha-o'sha.",
    ],
    privacy: `Javoblaringizni sun'iy intellekt tekshiradi. U uddalay olmasa, o'qituvchi eshitadi. Natijadan ${VOICE_KEPT_DAYS} kun keyin yozuv o'chiriladi.`,
    check: "Mikrofonni tekshirish",
    checking: "Yozilyapti: biror gap ayting…",
    listen: "Ovozingiz shunday eshitiladi",
    again: "Qayta tekshirish",
    refused: "Mikrofonga ruxsat berilmadi. Telefon sozlamalarida Telegram uchun mikrofonni yoqing.",
    missing: "Bu yerda mikrofon ishlamayapti. Boshqa telefondan urinib ko'ring.",
    go: "Speaking'ni boshlash",
    sending: (n: number) => `Javoblar yuborilmoqda: ${n} ta qoldi. Ilovani yopmang!`,
    returnText: "Speaking davom etyapti. Hoziroq qayting.",
  },

  works: {
    title: "IELTS tekshirish",
    empty: "Hozircha ish yo'q. Javoblarni sun'iy intellekt tekshiradi. U uddalay olmasa, bot sizga xabar beradi.",
    note: "Nomzodning ismi ko'rsatilmaydi, faqat raqami. Shunda baho adolatli bo'ladi.",
    kinds: { writing: "Writing", speaking: "Speaking" },
    trial: "sinov",
    failed: "Ishni ochib bo'lmadi.",
    words: (n: number, least: number) => `${n} so'z, kamida ${least} kerak edi`,
    nothing: "Hech narsa yozilmagan.",
    question: "Topshiriq",
    answer: "Javob",
    marks: "Baholar",
    band: (band: string) => `Ball: ${band}`,
    note1: "O'quvchiga izoh (ixtiyoriy)",
    noteHint: "Nima yaxshi, nimani yaxshilash kerak?",
    save: "Baholarni saqlash",
    saveAsk: "Baholar saqlansinmi?",
    saveText: "Keyin ularni o'zgartirib bo'lmaydi.",
    saveYes: "Ha, saqlansin",
    saved: "Baholar saqlandi",
    missing: "Hamma mezonni baholang",
    play: "Eshitish",
    voiceFailed: "Yozuv ochilmadi",
    long: "Kartochka mavzusi, 1–2 daqiqa",
  },
};
