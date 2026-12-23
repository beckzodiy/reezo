// All texts of the garden in one place, so that another language only needs another copy of this list.
import { getCondition, isBasketFull, RULES, type Condition, type GardenState, type Species, type Supply } from "@/lib/garden";
import type { LineId } from "@/lib/soniya";
import type { Mood } from "../Mascot";

export const SPECIES_TEXTS: Record<Species, { name: string; fruit: string; about: string }> = {
  apple: { name: "Olma", fruit: "olma", about: "Hamma uchun ochiq. Qizil, sariq va yashil olmalar beradi." },
  cherry: { name: "Gilos", fruit: "gilos", about: "Oppoq gullaydi, keyin juft-juft yaltiroq giloslar pishadi." },
  pomegranate: { name: "Anor", fruit: "anor", about: "Olov rang gullar va boshida toji bor qip-qizil anorlar." },
  apricot: { name: "O'rik", fruit: "o'rik", about: "Erta gullaydi. Mevasi oltinrang, yumshoq va shirin." },
  peach: { name: "Shaftoli", fruit: "shaftoli", about: "Pushti gullar va mayin tukli, qizg'ish shaftolilar." },
  pear: { name: "Nok", fruit: "nok", about: "Tik va ixcham daraxt. Noklari yashil-sariq bo'lib pishadi." },
  lemon: { name: "Limon", fruit: "limon", about: "Barglari doim yashil. Xushbo'y, sap-sariq limonlar beradi." },
  mandarin: { name: "Mandarin", fruit: "mandarin", about: "Quyuq yashil barglar orasida kichik, yorqin mandarinlar." },
  sunflower: { name: "Kungaboqar", fruit: "urug'", about: "Katta sariq gullari quyoshga qaraydi, keyin urug' beradi." },
};

const STAGES = ["Nihol", "Yosh ko'chat", "O'sayotgan daraxt", "Katta daraxt", "Gullash davri", "Meva tugish davri", "Hosil pishdi"];
const FLOWER_STAGES = ["Nihol", "Yosh o'simlik", "O'sayotgan gul", "Baland gul", "Gullash davri", "Urug' yetilmoqda", "Hosil pishdi"];
export const getStageName = (species: Species, stage: number) => (species === "sunflower" ? FLOWER_STAGES : STAGES)[stage];

export const SUPPLY_TEXTS: Record<Supply, { brand: string; name: string; about: string; value: string; effect: string; use: string; ask: string; useless: string }> = {
  water: {
    brand: "QOODUQ AQUA",
    name: "Suv",
    about: "Tuproqni namlaydi va barglarni tetik qiladi.",
    value: "Tuproq namligi",
    effect: `+${RULES.care.water.gives}% namlik`,
    use: "Sug'orish",
    ask: "1 ta suv ishlatiladi. Daraxtni sug'oraymi?",
    useless: "Tuproq hozir yetarlicha nam",
  },
  food: {
    brand: "QOODUQ BOTANICS",
    name: "O'g'it",
    about: "Tuproqni boyitadi. To'yimli tuproqda daraxt tezroq o'sadi.",
    value: "Tuproq oziqasi",
    effect: `+${RULES.care.food.gives}% oziqa`,
    use: "O'g'it solish",
    ask: "1 ta o'g'it ishlatiladi. Tuproqqa solaymi?",
    useless: "Tuproq hozir yetarlicha to'yimli",
  },
  medicine: {
    brand: "QOODUQ CARE",
    name: "Daraxt dorisi",
    about: "Kasal daraxtni davolaydi. O'sishni tezlashtirmaydi.",
    value: "Salomatlik",
    effect: `+${RULES.care.medicine.gives}% salomatlik`,
    use: "Davolash",
    ask: "1 ta dori ishlatiladi. Daraxtga sepaymi?",
    useless: "Daraxt sog'lom, dori kerak emas",
  },
};

export const CONDITION_NAMES: Record<Condition, string> = {
  healthy: "Sog'lom",
  attention: "E'tibor kerak",
  unhealthy: "Kasal",
  severe: "Quriyapti",
  dormant: "Uyquda",
};

/** How the tree is doing, and what Soniya says about it */
export function describeGarden(garden: GardenState): { title: string; text: string; mood: Mood; line?: LineId } {
  const { species, growth, hydration, nutrition } = garden;
  const { fruit } = SPECIES_TEXTS[species];
  switch (getCondition(garden)) {
    case "dormant":
      return { title: "Daraxtingiz uyquga ketdi", text: "U o'lmagan! Suv, dori va darslar uni uyg'otadi.", mood: "cry", line: "treeDead" };
    case "severe":
      return { title: "Daraxtingiz quriyapti!", text: "Hoziroq sug'oring va davolang.", mood: "cry", line: "treeDead" };
    case "unhealthy":
      return { title: "Daraxtingiz kasal", text: "Unga suv va dori yordam beradi.", mood: "sad", line: "treeDead" };
    case "attention":
      if (hydration < RULES.health.dryBelow)
        return { title: "Daraxtingiz chanqadi", text: "Ombordan suv olib, uni sug'oring.", mood: "sad", line: "treeThirsty" };
      if (nutrition < RULES.health.hungryBelow)
        return { title: "Daraxtingiz kuchsizlandi", text: "Tuproqda oziqa kam qoldi. Unga o'g'it soling.", mood: "sad" };
      return { title: "Daraxtingiz tuzalyapti", text: "Nam tuproqda u o'zi tiklanadi. Dori tezroq davolaydi.", mood: "happy" };
    case "healthy":
      if (isBasketFull(garden)) return { title: "Hosil tayyor!", text: `Savat ${fruit}ga to'ldi. Uni sotib, QCOIN oling.`, mood: "cheer" };
      if (growth === 0) return { title: "Bu sizning niholingiz", text: "Birinchi darsni qiling, u o'sa boshlaydi!", mood: "hello", line: "letsGo" };
      return { title: "Daraxtingiz sog'lom!", text: "Har bir dars uni o'stiradi.", mood: "happy", line: "treeGrows" };
  }
}

export const T = {
  title: "Hayot daraxti",
  stage: (n: number) => `${n}-bosqich`,
  /** `lessons` is rounded up */
  toNextStage: (lessons: number) => `Keyingi bosqichga taxminan ${lessons} ta dars`,
  sleeping: "Hozir o'smayapti. Avval uni davolang",
  study: "Dars qilish",
  bonus: (xp: number) => `Bugungi bonus: +${xp} XP`,
  bonusTaken: (xp: number) => `+${xp} XP olindi!`,
  bonusFailed: "Bonusni olib bo'lmadi. Qayta urinib ko'ring.",
  coins: (n: number) => `${n} QCOIN, hisobni ochish`,
  resetView: "Ko'rinishni qaytarish",
  failed: "Server bilan bog'lanib bo'lmadi. Qayta urinib ko'ring.",
  close: "Yopish",
  back: "Orqaga",

  trees: {
    title: "Daraxt tanlash",
    open: "Daraxt tanlash",
    premium: "Premium",
    current: "Shu daraxt o'syapti",
    choose: "Shu daraxtni ekish",
    locked: "Premium bilan ochish",
    lockedAbout: "Bu daraxt Premium obunada ochiladi.",
    kept: "O'sish, ombor va QCOIN saqlanadi.",
    stages: "O'sish bosqichlari",
    preview: "Ko'rib chiqish",
    ended: (name: string) => `Premium tugagan. ${name} sizni kutyapti: Premium yoqilsa, orolga qaytadi.`,
  },

  warehouse: {
    title: "Omborxona",
    open: "Omborxona",
    amount: (n: number) => `${n} ta`,
    inStock: (n: number) => `Omborda ${n} ta`,
    empty: "Omborda qolmadi. U darsdan keyingi sandiqlardan chiqadi.",
    yes: "Ha",
    no: "Bekor qilish",
    from: "Mahsulotlar darsdan keyingi sandiqlardan chiqadi va omborda saqlanadi.",
    turn: "Barmoq bilan aylantiring",
  },

  basket: {
    label: (n: number, all: number) => `${n} / ${all}`,
    ready: (price: number) => `Sotish · ${price}`,
    title: (name: string) => `${name} savati`,
    filling: (hours: number) => (hours > 1 ? `Savat taxminan ${hours} soatda to'ladi` : "Savat bir soat ichida to'ladi"),
    full: "Savat to'ldi! Uni sotib, QCOIN oling",
    waits: "Daraxt kasal. U tuzalsa, mevalar yana savatga tushadi.",
    quantity: "Savatda",
    count: (n: number, all: number, fruit: string) => `${n} / ${all} ta ${fruit}`,
    price: "Narxi",
    rule: "Bitta to'la savat bir marta sotiladi. Keyin daraxt yana gullaydi.",
    sell: (price: number) => `${price} QCOINga sotish`,
    sold: (price: number) => `Savat sotildi: +${price} QCOIN`,
  },

  state: {
    title: "Daraxt holati",
    values: { hydration: "Tuproq namligi", nutrition: "Tuproq oziqasi", health: "Salomatlik", growth: "O'sish", fruit: "Meva holati" },
    hints: {
      hydration: `Kuniga ${RULES.thirst}% kamayadi. Suv qo'shadi.`,
      nutrition: `Kuniga ${RULES.hunger}% kamayadi. O'g'it qo'shadi.`,
      health: "Nam tuproqda o'zi tiklanadi. Dori tezroq davolaydi.",
      growth: `Darslar o'stiradi, kuniga ko'pi bilan ${RULES.growth.perDay} ball.`,
      fruit: "Daraxt qurib qolsa, mevalar so'liydi.",
    },
    noFruit: "Hali meva yo'q",
    warehouse: "Omborxonani ochish",
  },

  chest: {
    title: "Dars uchun sandiq!",
    tap: "Ichida nima bor? Bosib oching",
    open: "Ochish",
    chances: "Chiqish ehtimoli",
    short: { water: "suv", food: "o'g'it", medicine: "dori" },
    need: "Daraxtga nima kerak bo'lsa, o'sha ko'proq chiqadi.",
    added: (n: number) => `Omborga qo'shildi. Endi ${n} ta bor`,
    more: (n: number) => `Yana ochish (${n})`,
    toTree: "Daraxtga o'tish",
    later: "Keyinroq",
    done: "Davom etish",
    waiting: (n: number) => `${n} ta ochilmagan sandiq`,
  },

  wallet: {
    title: "QCOIN",
    balance: "Hisobingizda",
    how: "Qanday ishlanadi?",
    steps: ["Dars qiling: daraxt o'sadi", "Uni sug'oring va o'g'itlang", "Hosil pishgach, savatni soting"],
    prices: (apple: number, other: number) => `Olma savati ${apple} QCOIN, Premium daraxtlar savati ${other} QCOIN.`,
    history: "Tarix",
    noHistory: "Hali harakatlar yo'q. Birinchi hosilingizni kutib qolamiz!",
    harvest: (name: string) => `${name} savati sotildi`,
    purchase: (name: string) => `${name} olindi`,
    toTree: "Daraxtga o'tish",
  },
};
