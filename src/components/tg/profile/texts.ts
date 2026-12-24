// All texts of the profile in one place, so that another language only needs another copy of this list.
import type { Color, Pattern } from "@/lib/profile";

export const COLOR_NAMES: Record<Color, string> = {
  blue: "Ko'k",
  aqua: "Moviy",
  green: "Yashil",
  peach: "Shaftoli rang",
  rose: "Pushti",
  slate: "Kulrang",
};

export const PATTERN_NAMES: Record<Pattern, string> = {
  star: "Yulduzlar",
  leaf: "Barglar",
  "book-open": "Kitoblar",
  moon: "Oylar",
  "tree-palm": "Palmalar",
  globe: "Globuslar",
  snowflake: "Qor parchalari",
};

export const P = {
  title: "Profil",
  back: "Orqaga",
  cancel: "Bekor qilish",
  done: "Tayyor",
  edit: "Tahrirlash",
  search: "Qidirish",
  clear: "Tozalash",
  nothingFound: "Hech narsa topilmadi",
  retry: "Qayta urinish",
  failed: "Server bilan bog'lanib bo'lmadi. Qayta urinib ko'ring.",
  saved: "Saqlandi",
  premiumOnly: "Premium uchun",
  onProfile: "Profilimda ko'rsatish",

  actions: {
    setEmoji: "Emoji holatini o'rnatish",
    changeEmoji: "Emoji holatini o'zgartirish",
    look: "Profil ko'rinishini o'zgartirish",
    setPhoto: "Profil rasmini o'rnatish",
    changePhoto: "Profil rasmini o'zgartirish",
    badge: "Premium belgisini o'zgartirish",
    channel: "@qooduq kanali",
  },
  panel: {
    badge: "Premium belgisi",
    emoji: "Emoji holati",
    findBadge: "Belgi qidirish",
    findEmoji: "Emoji qidirish",
    removeEmoji: "Holatni olib tashlash",
    found: "Topildi",
  },
  photo: {
    title: "Profil rasmi",
    gallery: "Galereyadan tanlash",
    camera: "Suratga olish",
    remove: "Rasmni olib tashlash",
    crop: "Rasmni joylashtiring",
    zoom: "Kattalashtirish",
    set: "O'rnatish",
    notPicture: "Bu faylni rasm sifatida ochib bo'lmadi",
    saved: "Yangi rasm o'rnatildi",
  },
  editing: {
    title: "Profilni tahrirlash",
    newPhoto: "Yangi rasm o'rnatish",
    first: "Ism",
    last: "Familiya",
    nameNote: "Boshqa o'quvchilar faqat ismingizni ko'radi.",
    bio: "Bio",
    bioNote: "O'zingiz haqingizda bir-ikki so'z. Masalan: IELTS'ga tayyorlanyapman.",
    phone: "Telefon",
    addPhone: "Telefon raqamini qo'shish",
    removePhone: "Raqamni o'chirish",
    phoneNote: "Raqamingizni boshqa o'quvchilar ko'rmaydi.",
    noPhone: "Raqam kelmadi. Qayta urinib ko'ring.",
    oldTelegram: "Telegram ilovangizni yangilang",
  },
  look: {
    title: "Profil ko'rinishi",
    color: "Fon rangi",
    noColor: "Rangsiz",
    pattern: "Naqsh",
    noPattern: "Naqshsiz",
    save: "Saqlash",
    saved: "Profil ko'rinishi saqlandi",
  },
  mine: {
    title: "Mening profilim",
    phone: "telefon",
    bio: "bio",
    awards: "Mukofotlar",
    things: "Kolleksiya",
    note: "Boshqalar profilingizni shunday ko'radi, faqat familiya va raqamingizsiz.",
  },
  student: {
    title: "O'quvchi",
    nothing: (name: string) => `${name} profiliga hali hech narsa qo'ymagan`,
    failed: "Profilni ochib bo'lmadi.",
  },
  premium: {
    title: "QOODUQ Premium",
    active: (date: string) => `${date} gacha faol`,
    inactive: "Yuraklar tugashini kutmang, istagancha o'rganing!",
    learning: "O'qish uchun",
    hearts: "Cheksiz yuraklar",
    heartsText: "Xato qilsangiz ham dars to'xtamaydi",
    bonus: "Kunlik bonus 2 barobar",
    bonusText: (usual: number, double: number) => `${usual} o'rniga ${double} XP`,
    trees: "8 ta yangi daraxt",
    treesText: "Gilos, anor, o'rik, shaftoli, nok, limon, mandarin va kungaboqar",
    cup: "Premium kubok",
    cupText: "Mukofotlaringiz orasida maxsus kubok",
    tools: "Profilingiz uchun",
    badge: "Premium belgisi",
    badgeText: "Ismingiz yonidagi belgini tanlang",
    emoji: "Emoji holati",
    emojiText: "Bugungi kayfiyatingizni ko'rsating",
    color: "Fon rangi",
    colorText: "Profilingizning yuqori qismini bo'yang",
    pattern: "Naqshlar",
    patternText: "Rasmingiz ortiga mayin shakllar qo'shing",
    onProfile: "Profilimda",
    awards: "Mukofotlarni ko'rsatish",
    things: "Kolleksiyani ko'rsatish",
    manage: "Obunani Telegram sozlamalaridagi «Stars» bo'limida boshqarasiz.",
    buy: "Premium olish",
  },
  wallet: {
    title: "QCOIN hamyon",
    how: "Qanday ishlanadi?",
    steps: [
      { title: "Dars qiling", text: "Har bir darsdan daraxtingiz o'sadi" },
      { title: "Daraxtni parvarish qiling", text: "Uni sug'oring va o'g'itlang" },
      { title: "Hosilni soting", text: "Meva pishgach, savatni soting" },
    ],
    prices: (apple: number, other: number) => `Olma savati ${apple} QCOIN, Premium daraxtlar savati ${other} QCOIN turadi.`,
    toTree: "Daraxtga o'tish",
    history: "Tarix",
    noHistory: "Hali harakatlar yo'q. Birinchi hosilingizni kutib qolamiz!",
    harvest: (name: string) => `${name} savati sotildi`,
    purchase: (name: string) => `Market: ${name}`,
  },
  awards: { title: "Mukofotlarim", got: "Olingan" },
  things: { title: "Kolleksiyam" },
  goal: {
    title: "Kunlik maqsad",
    names: { 50: "Yengil", 100: "O'rtacha", 150: "Jiddiy", 250: "Kuchli" },
    lessons: (count: number) => `Kuniga ${count} ta dars`,
    note: "Darslar va mashqlardan olgan XP maqsadga qo'shiladi, kunlik bonus esa qo'shilmaydi. Asosiy sahifadagi halqa shu maqsadni ko'rsatadi.",
  },
  sessions: {
    title: "Faol seanslar",
    current: "Shu qurilma",
    inTelegram: "QOODUQ Telegram'da",
    onWeb: "QOODUQ saytida",
    online: "onlayn",
    endOthers: "Boshqa seanslarni tugatish",
    endNote: "Shu qurilmadan boshqa hamma joyda hisobingizdan chiqiladi. Telegram'da ilova qayta ochilsa, unga o'zi yana kiradi.",
    others: "Boshqa qurilmalar",
    ended: "Boshqa seanslar tugatildi",
  },
  privacy: {
    title: "Maxfiylik va xavfsizlik",
    whoSees: "Kim ko'radi",
    photo: "Profil rasmi",
    awards: "Mukofotlar",
    things: "Kolleksiya",
    phone: "Telefon va familiya",
    everybody: "Hamma",
    nobody: "Hech kim",
    onlyMe: "Faqat siz",
    seeNote: "O'zgartirish uchun qatorni bosing.",
    security: "Xavfsizlik",
    securityNote:
      "Hisobingizga Telegram orqali kiriladi. Kod-parol va ikki bosqichli tekshiruvni Telegram sozlamalarida yoqing.",
  },
  sound: {
    title: "Ovoz va tebranish",
    sound: "Ovoz",
    soundText: "Effektlar va Soniyaning ovozi",
    vibration: "Tebranish",
    vibrationText: "Javoblar va muhim tugmalarda",
    note: "Inglizcha so'zlar baribir eshitiladi, chunki ular darsning bir qismi.",
  },
  theme: {
    title: "Ilova ko'rinishi",
    light: "Yorug'",
    dark: "Tungi",
    auto: "Avtomatik",
    note: "Avtomatik: Telegram ko'rinishiga moslashadi.",
  },
  qr: {
    title: "QR kod",
    text: "Profilingizni QOODUQ'da ochish uchun shu kodni skanerlang.",
    share: "Ulashish",
    message: "QOODUQ'dagi profilim",
    failed: "QR kodni tayyorlab bo'lmadi.",
  },
  finder: { all: "Barcha sozlamalar", results: "Natijalar" },
};

const pad = (n: number) => String(n).padStart(2, "0");

/** 24.12.2026 */
export const formatDate = (time: number | string) => new Date(time).toLocaleDateString("ru-RU");

/** "Bugun, 18:40", "Kecha, 09:12" or a date */
export function formatMoment(time: number): string {
  const moment = new Date(time);
  const today = new Date();
  const days = Math.round((new Date(today.toDateString()).getTime() - new Date(moment.toDateString()).getTime()) / 86_400_000);
  if (days > 1 || days < 0) return formatDate(time);
  return `${days === 0 ? "Bugun" : "Kecha"}, ${pad(moment.getHours())}:${pad(moment.getMinutes())}`;
}

/** +998 90 123 45 67 */
export const formatPhone = (phone: string) => phone.replace(/^\+?998(\d{2})(\d{3})(\d{2})(\d{2})$/, "+998 $1 $2 $3 $4");

/** Small letters without apostrophes, which everybody types differently */
export const simplify = (text: string) => text.toLowerCase().replace(/['’‘ʻʼ`]/g, "");
