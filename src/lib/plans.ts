export type Plan = {
  id: string;
  emoji: string;
  name: string;
  tagline: string;
  price: string;
  period: string;
  desc: string;
  features: { text: string; included: boolean }[];
  cta: string;
  popular: boolean;
  /** tailwind gradient used on the 3D card glow / header */
  gradient: string;
  /** hex accent used for the 3D emblem */
  accent: string;
};

export const plans: Plan[] = [
  {
    id: "uchqun",
    emoji: "⚡",
    name: "Uchqun",
    tagline: "Birinchi uchqun — ilk qadam",
    price: "9,900",
    period: "so'm/oy",
    desc: "Ingliz tilini endi boshlayotganlar uchun",
    features: [
      { text: "Boshlang'ich video darslar", included: true },
      { text: "Shaxsiy o'quvchi kabineti", included: true },
      { text: "Progress kuzatuvi", included: true },
      { text: "Kunlik yangi so'zlar", included: true },
      { text: "Barcha darajadagi darslar", included: false },
      { text: "Rasmiy sertifikat", included: false },
      { text: "Jonli Speaking darslari", included: false },
      { text: "Native speakerlar bilan suhbat 🇺🇸🇬🇧🇦🇺", included: false },
    ],
    cta: "Uchqunni yoqish",
    popular: false,
    gradient: "from-amber-400 to-orange-500",
    accent: "#FF9F1C",
  },
  {
    id: "lochin",
    emoji: "🦅",
    name: "Lochin",
    tagline: "Lochindek tez va baland",
    price: "14,500",
    period: "so'm/oy",
    desc: "Eng ko'p tanlanadigan muvozanatli reja",
    features: [
      { text: "Barcha video darslar (A1–C2)", included: true },
      { text: "Shaxsiy o'quvchi kabineti", included: true },
      { text: "Cheksiz mashqlar va testlar", included: true },
      { text: "Uyga vazifalar tekshiruvi", included: true },
      { text: "Rasmiy sertifikat", included: true },
      { text: "Jonli Speaking darslari", included: false },
      { text: "IELTS tayyorgarlik moduli", included: false },
      { text: "Native speakerlar bilan suhbat 🇺🇸🇬🇧🇦🇺", included: false },
    ],
    cta: "Lochin bo'lib uchish",
    popular: true,
    gradient: "from-primary-400 to-primary-700",
    accent: "#6C3CE1",
  },
  {
    id: "humo",
    emoji: "👑",
    name: "Humo",
    tagline: "Afsonaviy Humo qushi — eng yuqori cho'qqi",
    price: "39,900",
    period: "so'm/oy",
    desc: "AQSh, Buyuk Britaniya va Avstraliyalik native speakerlar bilan jonli suhbat",
    features: [
      { text: "Lochin rejasidagi hammasi", included: true },
      { text: "Native speakerlar bilan suhbat 🇺🇸🇬🇧🇦🇺", included: true },
      { text: "Jonli Speaking darslari", included: true },
      { text: "IELTS tayyorgarlik moduli", included: true },
      { text: "Shaxsiy ustoz yordami", included: true },
      { text: "Ustuvor 24/7 yordam", included: true },
      { text: "Oila uchun 3 ta profil", included: true },
      { text: "Shaxsiy o'quv rejasi", included: true },
    ],
    cta: "Humoga aylanish",
    popular: false,
    gradient: "from-accent-400 to-teal-600",
    accent: "#00C9A7",
  },
];
