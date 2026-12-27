// All texts of the introductions

export const I = {
  skip: "O'tkazib yuborish",
  next: "Keyingi",
  start: "Boshlash",
  go: "Davom etish",
  pages: "Sahifalar",
  page: (number: number) => `${number}-sahifa`,

  welcome: {
    hello: { title: "Qooduqqa xush kelibsiz!", text: "Ingliz tilini har kuni ozgina, o'ynab o'rganasiz." },
    tree: { title: "Daraxtingizni o'stiring", text: "Dars qilganingiz sari u o'sadi va meva beradi." },
    coins: { title: "QCOIN yig'ing", text: "Hosilni soting va Marketdan yoqqanini oling." },
    rating: { title: "Reytingda ko'tariling", text: "XP to'plang va do'stlaringiz bilan bellashing." },
    /** The only page for a new student. The others are for whoever opens the introduction again */
    first: { title: "Qooduqqa xush kelibsiz!", text: "Men Bo'taman. Ingliz tilini har kuni ozgina, birga o'ynab o'rganamiz!" },
  },

  /** The question how much English the student knows. The levels are the ones of the course */
  level: {
    title: "Ingliz tilini qanchalik bilasiz?",
    text: "Keling, darslarni sizga mos joydan boshlaymiz!",
    /** For a new student, who should not have to think about it for long */
    easy: "Ikkilansangiz, birinchisini tanlang. Keyin o'zgartirsa bo'ladi!",
    /** For those who were here before the question */
    news: "Yangilik! Kursga 300 ta missiya va 2 ta daraja qo'shildi: B2 va C1. Sizga mosini birga topamiz.",
    levels: [
      { about: "Endi boshlayapman", example: "Hello! My name is Ali." },
      { about: "Oddiy gaplarni tushunaman", example: "I went to the park yesterday." },
      { about: "Bemalol gaplasha olaman", example: "If I had time, I would travel more." },
      { about: "Fikrimni erkin bayon qilaman", example: "She might have missed the train." },
      { about: "Deyarli ona tilimdek bilaman", example: "Rarely have I seen such a view." },
    ],
    unsure: "Ikkilansangiz, birinchisini tanlang. Keyin uni Profilda o'zgartirsa bo'ladi.",
    go: "Davom etish",
    /** For a new student, because the first lesson opens by itself then */
    first: "Birinchi darsni boshlash",
    later: "Keyinroq",
    cancel: "Bekor qilish",
    back: "Orqaga",
    /** Where to go on, for those who have done a part of another level */
    place: {
      title: "Qayerdan davom etamiz?",
      kept: "Xavotir olmang: bajargan missiyalaringiz, XP va seriyangiz joyida qoladi.",
      here: "Hozirgi joyimdan",
      there: (level: string) => `${level} darajasidan`,
      unit: (level: string, number: number, title: string) => `${level}, ${number}-bo'lim: ${title}`,
    },
  },

  /** After the day on which the app did not open */
  sorry: {
    title: "Uzr so'raymiz!",
    text: (isYesterday: boolean) =>
      `${isYesterday ? "Kecha" : "27-dekabr kuni"} Qooduq bir necha soat ishlamay qoldi. Noqulaylik uchun kechiring, endi hammasi joyida!`,
    saved: "Seriyangiz saqlanib qoldi: o'sha kunga bepul “Muz qalqon” berdik.",
  },

  /** While the badge flies in, and when it is there */
  premium: {
    before: { title: "To'lov qabul qilindi", text: "Premium yoqilmoqda..." },
    after: { title: "Premium sizniki!", text: (until: string) => `Rahmat! Obunangiz ${until} gacha to'langan.` },
  },
  /** While the box is closed, and when it is open */
  gift: {
    before: { title: "Sizga sovg'a bor!", text: "Hozir ochiladi..." },
    after: { title: (giver: string) => `${giver} sizga Premium sovg'a qildi!`, text: (until: string) => `Premium ${until} gacha ishlaydi.` },
  },
  /** What Premium brings */
  benefits: {
    hearts: { title: "Cheksiz yurak", text: "Xato qilsangiz ham dars to'xtamaydi. Kunlik bonus ham 2 barobar." },
    trees: { title: "8 ta yangi daraxt", text: "Mandarin, gilos, kungaboqar... «Daraxt» bo'limida tanlang." },
    profile: { title: "Profilingiz ham boshqacha", text: "Belgi, emoji, ranglar va 4 harfli username." },
  },
};
