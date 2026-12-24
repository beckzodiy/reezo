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
    hearts: { title: "Cheksiz yurak", text: "Xato qilsangiz ham dars to'xtamaydi. Kunlik bonus esa 2 barobar." },
    trees: { title: "8 ta yangi daraxt", text: "Mandarin, gilos, kungaboqar... «Daraxt» bo'limida tanlang." },
    profile: { title: "Profilingiz ham boshqacha", text: "Belgi, emoji, ranglar va 4 harfli username." },
  },
};
