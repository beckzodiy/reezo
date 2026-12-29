// All texts of the tab "Native"
import type { Voice } from "@/lib/native";

export const N = {
  title: "Native",
  about: "Native speakerga ergashib gapiring. Talaffuz ham, ravonlik ham shunday o'sadi!",

  locked: {
    title: "Bu bo'lim to'liq Premium uchun",
    text: "Obuna bo'lsangiz ochiladi. Do'stlar uchun berilgan qisqa Premium yetmaydi.",
    buy: "Premium olish",
  },

  talk: {
    title: "Native bilan suhbat",
    soon: "Tez orada",
    text: "Siz bilan inglizcha gaplashadigan native speakerlarni qidiryapmiz. Topilsa, shu yerda chiqadi.",
  },

  shadowing: {
    title: "Shadowing",
    steps: ["Gapni tinglang", "Ovozi bilan birga ayting", "Yozib, solishtiring"],
    voices: { men: "Erkaklar uchun", women: "Ayollar uchun" } satisfies Record<Voice, string>,
  },

  video: {
    loading: "Video yuklanmoqda",
    back: (seconds: number) => `${seconds} soniya orqaga`,
    hint: "Gapni tinglang va xuddi shunday ayting",
    private: "Ovozingiz faqat shu telefonda turadi.",
  },
};
