// All texts of the collection in one place, so that another language only needs another copy of this list.
import type { Category } from "@/lib/collectibles";

export const CATEGORY_NAMES: Record<Category | "all", string> = {
  all: "Hammasi",
  cars: "Avtomobillar",
  beauty: "Go'zallik",
  mushrooms: "Qo'ziqorinlar",
  gifts: "Sovg'alar",
};

interface ItemTexts {
  name: string;
  about: string;
  /** What it is called in English, for everything but the cars */
  english?: string;
  /** Names of the variants and of their backgrounds */
  variants: Record<string, { name?: string; background: string }>;
}

export const ITEM_TEXTS: Record<string, ItemTexts> = {
  "malibu-2": {
    name: "Malibu 2",
    about: "Katta va sokin sedan. Uzoq yo'lda ham yumshoq yuradi.",
    variants: { silver: { name: "Kumushrang", background: "Tungi ko'k" } },
  },
  captiva: {
    name: "Captiva",
    about: "Butun oila sig'adigan baland krossover.",
    variants: { red: { name: "Qizil", background: "Bulutli ko'k" } },
  },
  tracker: {
    name: "Tracker",
    about: "Shahar uchun ixcham krossover. Unda o'tirib, yo'lni uzoqdan ko'rasiz.",
    variants: { white: { name: "Oq marvarid", background: "To'q feruza" } },
  },
  onix: {
    name: "Onix",
    about: "Zamonaviy sedan: ingichka faralar va chiroyli chiziqlar.",
    variants: { white: { name: "Oq marvarid", background: "To'q zumrad" } },
  },
  cobalt: {
    name: "Cobalt",
    about: "Yo'llarimizda juda ko'p uchraydigan sedan. Yukxonasi keng.",
    variants: { graphite: { name: "Grafit", background: "Metall kulrang" } },
  },
  gentra: {
    name: "Gentra",
    about: "Ko'p oilalarning sevimli sedani. Yumshoq va ishonchli.",
    variants: { red: { name: "Qizil", background: "To'q kumush" }, black: { name: "Qora", background: "Och kumush" } },
  },
  "nexia-3": {
    name: "Nexia 3",
    about: "Ixcham va chaqqon sedan. Tor ko'chada ham oson buriladi.",
    variants: { blue: { name: "Ko'k", background: "Iliq grafit" }, graphite: { name: "Grafit", background: "Qum rang" } },
  },
  lacetti: {
    name: "Lacetti",
    about: "Gentradan oldingi mashhur model. Hozir ham yo'llarimizda.",
    variants: { white: { name: "Oq", background: "Zaytun kulrang" } },
  },
  "nexia-2": {
    name: "Nexia 2",
    about: "Birinchi Nexianing yangilangan ko'rinishi. Sodda va chidamli.",
    variants: { champagne: { name: "Shampan", background: "Sokin ko'k" } },
  },
  "nexia-1": {
    name: "Nexia 1",
    about: "Asakada yig'ilgan ilk modellardan. Ko'pchilikning birinchi mashinasi.",
    variants: { green: { name: "To'q yashil", background: "Anor rang" }, cherry: { name: "Olcha rang", background: "Krem" } },
  },

  dyson: {
    name: "Dyson fen",
    english: "Dyson hair dryer",
    about: "Bosh qismi ichi bo'sh fen: havo halqaning ichidan chiqadi.",
    variants: { classic: { background: "Binafsha tuman" } },
  },
  styler: {
    name: "Soch stayleri",
    english: "Professional hair styler",
    about: "Issiq havo bilan sochni quritadi va jingalak qiladi. Cho'tkasi ham bor.",
    variants: { classic: { background: "To'q shampan" } },
  },
  perfume: {
    name: "Atir",
    english: "Premium perfume",
    about: "Qalin shisha idish, oltinrang bo'yin va qora qopqoq.",
    variants: { classic: { background: "Osmon kulrang" } },
  },
  lipstick: {
    name: "Lab bo'yog'i",
    english: "Premium lipstick",
    about: "Klassik qizil rang, qora va oltinrang g'ilofda.",
    variants: { classic: { background: "So'lgan atirgul" } },
  },
  mascara: {
    name: "Kiprik tushi",
    english: "Luxury mascara",
    about: "Pushti-oltin g'ilof va mayin cho'tka.",
    variants: { classic: { background: "Ko'mir rang" } },
  },
  "nail-polish": {
    name: "Tirnoq laklari",
    english: "Nail polish collection",
    about: "Beshta rang: qizildan tortib sutli pushtigacha.",
    variants: { classic: { background: "Shaftoli guli" } },
  },

  golden: {
    name: "Oltin qo'ziqorin",
    english: "Golden fantasy mushroom",
    about: "Ertakdan chiqqan qo'ziqorin. Bunaqasini o'rmondan topolmaysiz.",
    variants: { classic: { background: "Tun binafshasi" } },
  },
  blue: {
    name: "Moviy qo'ziqorin",
    english: "Blue mushroom",
    about: "Osmondek ko'k. Bunday qo'ziqorinlar Yangi Zelandiya o'rmonlarida o'sadi.",
    variants: { classic: { background: "Iliq olovrang" } },
  },
  amanita: {
    name: "Qizil muxomor",
    english: "Fly agaric",
    about: "Oq nuqtali qizil qalpoq. Juda chiroyli, lekin zaharli!",
    variants: { classic: { background: "Qalin o'rmon" } },
  },
  "lions-mane": {
    name: "Sher yoli",
    english: "Lion's mane",
    about: "Oppoq ignalari sherning yoliga o'xshab osilib turadi.",
    variants: { classic: { background: "Ko'mir kulrang" } },
  },
  morel: {
    name: "Smorchok",
    english: "Morel",
    about: "Qalpog'i asalari iniga o'xshaydi. U bahorda chiqadi.",
    variants: { classic: { background: "To'q zaytun" } },
  },
  chanterelle: {
    name: "Tulkicha",
    english: "Golden chanterelle",
    about: "Kichkina karnayga o'xshaydi, rangi tuxum sarig'idek.",
    variants: { classic: { background: "Sokin ko'k" } },
  },
  porcini: {
    name: "Oq qo'ziqorin",
    english: "Porcini",
    about: "Qalin oyoqli o'rmon qo'ziqorini. Oshpazlar uni juda qadrlaydi.",
    variants: { classic: { background: "Iliq qum" } },
  },
  enoki: {
    name: "Enoki",
    english: "Enoki",
    about: "Uzun, ingichka va oppoq. Yaponiyada sho'rvaga solinadi.",
    variants: { classic: { background: "Och havorang" } },
  },
  shiitake: {
    name: "Shiitake",
    english: "Shiitake",
    about: "Yapon va xitoy taomlarining eng mashhur qo'ziqorinlaridan biri.",
    variants: { classic: { background: "To'q olcha" } },
  },
  oyster: {
    name: "Veshenka",
    english: "Oyster mushroom",
    about: "Daraxt tanasida ustma-ust o'sadi. Uni uyda ham yetishtirsa bo'ladi.",
    variants: { classic: { background: "Mayin lavanda" } },
  },

  ring: { name: "Uzuk", english: "Ring", about: "Yaltiroq toshli oltin uzuk.", variants: { classic: { background: "Oltin tus" } } },
  gem: { name: "Olmos", english: "Diamond", about: "Har qirrasi yaltiraydigan olmos.", variants: { classic: { background: "Muz tus" } } },
  trophy: { name: "Kubok", english: "Trophy", about: "G'olib uchun oltin kubok.", variants: { classic: { background: "Kahrabo tus" } } },
  cake: { name: "Tort", english: "Cake", about: "Shamli bayram torti.", variants: { classic: { background: "Pushti tus" } } },
  roses: { name: "Guldasta", english: "Bouquet", about: "Bir dasta atirgul.", variants: { classic: { background: "Yashil tus" } } },
  gift: { name: "Sovg'a qutisi", english: "Gift box", about: "Lentali sovg'a. Ichida nima borligi sir!", variants: { classic: { background: "Qizil tus" } } },
  teddy: { name: "Ayiqcha", english: "Teddy bear", about: "Mayin va mehribon ayiqcha.", variants: { classic: { background: "Asal tus" } } },
};

export const C = {
  title: "Kolleksiya",
  shelves: { shop: "Do'kon", mine: "Meniki", rewards: "Mukofotlar" },
  categories: "Turlari",
  coins: (n: number) => `${n} QCOIN, hisobni ochish`,
  close: "Yopish",
  more: "Yana",
  retry: "Qayta urinish",
  failed: "Server bilan bog'lanib bo'lmadi. Qayta urinib ko'ring.",
  loadFailed: "Kolleksiyani ochib bo'lmadi.",

  shop: {
    owned: (n: number) => `Sizda ${n} ta bor`,
    price: (n: number) => `${n} QCOIN`,
    premium: "Premium uchun",
    limited: "Soni cheklangan",
    event: "Faqat shu kunlarda",
    soldOut: "Tugagan",
  },
  mine: {
    empty: "Kolleksiyangiz hali bo'sh",
    emptyText: "Do'kondan birinchi buyumingizni tanlang. QCOIN daraxt hosilidan yig'iladi.",
    toShop: "Do'konga o'tish",
    count: (all: number, shown: number) => `${all} ta buyum, ${shown} tasi profilingizda`,
  },
  state: {
    private: "Faqat o'zingizga ko'rinadi",
    profile: "Profilingizda: hamma ko'radi",
    hidden: "Yashirilgan: hech kim ko'rmaydi",
  },

  item: {
    number: (n: number) => `#${n}`,
    background: (name: string) => `${name} fon`,
    toProfile: "Profilga qo'shish",
    offProfile: "Profildan olish",
    hide: "Yashirish",
    show: "Ko'rsatish",
    edit: "Izoh",
    about: "Tavsif",
    details: "Ma'lumotlar",
    owner: "Egasi",
    me: (name: string) => `${name} (siz)`,
    id: "Buyum ID raqami",
    order: "Tartib raqami",
    category: "To'plam",
    variant: "Rangi",
    english: "Inglizcha nomi",
    backgroundLabel: "Fon",
    date: "Olingan sana",
    paid: "To'langan",
    quantity: "Soni",
    pieces: (n: number) => `${n} ta`,
    lights: "Faralarni yoqish",
    photo: "Surat asosi",
    changed: "o'zgartirilgan",
    copyId: "ID raqamini nusxalash",
    copied: "ID raqami nusxalandi",
    copyFailed: "Nusxalab bo'lmadi",
    history: "QCOIN tarixi",
    toShop: "Do'konda ko'rish",
    done: {
      toProfile: "Profilingizga qo'shildi",
      offProfile: "Profildan olindi. U hali ham sizniki",
      hide: "Yashirildi. Endi uni faqat siz ko'rasiz",
      show: "Yana ko'rinadi",
      note: "Izoh saqlandi",
    },
  },
  note: {
    title: "Izohim",
    hint: "Izohni faqat o'zingiz ko'rasiz",
    placeholder: "Bu buyum siz uchun nimasi bilan aziz?",
    save: "Saqlash",
    cancel: "Bekor qilish",
  },

  buy: {
    button: (price: number) => `Sotib olish · ${price}`,
    again: (price: number) => `Yana olish · ${price}`,
    ask: (name: string) => `${name} sotib olinsinmi?`,
    price: "Narxi",
    balance: "Hisobingizda",
    left: "Qoladi",
    yes: "Ha, olaman",
    no: "Bekor qilish",
    bought: "Endi bu sizniki!",
    poor: (n: number) => `Yana ${n} QCOIN kerak`,
    howTo: "QCOIN qanday yig'iladi?",
    premium: "Bu buyum Premium obunachilarga sotiladi",
    toPremium: "Premium haqida",
    stock: (left: number, total: number) => `Jami ${total} ta chiqarilgan, ${left} tasi qoldi`,
    soldOut: "Hammasi sotib bo'lingan",
    event: (until: string) => `Sotuv ${until} kuni tugaydi`,
    ended: "Hozir sotuvda emas",
  },

  profile: {
    title: "Kolleksiyam",
    all: "Hammasi",
    empty: "Profilingizga hali buyum qo'ymadingiz.",
    emptyText: "Kolleksiyangizdagi buyumni ochib, «Profilga qo'shish» tugmasini bosing.",
    toMine: "Kolleksiyani ochish",
    student: "O'quvchi",
    count: (n: number) => `${n} ta buyum`,
    nothing: (name: string) => `${name} hali profiliga buyum qo'ymagan`,
    loadFailed: "Profilni ochib bo'lmadi.",
  },
};
