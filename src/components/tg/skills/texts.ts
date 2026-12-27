// All texts of the exercises for the four skills and of the exam in one place, so that another language only needs
// another copy of this list.
import type { Skill } from "@/lib/skills";
import type { Slip } from "@/lib/skills/check";
import type { Level } from "@/lib/skills/types";
import { EXAM_PASS } from "@/lib/xp";

export const SKILL_TEXTS: Record<Skill | "exam", { title: string; subtitle: string; about: string }> = {
  reading: {
    title: "Reading",
    subtitle: "Matnlar",
    about: "Matndagi istalgan so'zni bossangiz, tarjimasi chiqadi.",
  },
  listening: {
    title: "Listening",
    subtitle: "Audio",
    about: "Suhbatni istagancha qayta eshiting. Tez tuyulsa, sekinlashtiring.",
  },
  writing: {
    title: "Writing",
    subtitle: "Yozish",
    about: "Avval bitta gap, keyin kichik matn yozasiz. Oxirida uni namuna bilan solishtirasiz.",
  },
  speaking: {
    title: "Speaking",
    subtitle: "Gapirish",
    about: "Gapni eshiting, ovozingizni yozib oling va namuna bilan solishtiring.",
  },
  exam: {
    title: "Mock Exam",
    subtitle: "IELTS imtihoni",
    about: "O'zingizni sinab ko'rasizmi? O'qish, tinglash va yozish bitta sinovda!",
  },
};

export const LEVELS: Record<Level, string> = { 1: "Oson", 2: "O'rtacha", 3: "Qiyin", 4: "Juda qiyin" };

/** Explains what a text still needs. English stands in “quotation marks” */
export function explain(slip: Slip): string {
  switch (slip.kind) {
    case "short":
      return `Kamida ${slip.least} ta so'z yozing. Hozircha ${slip.words} ta.`;
    case "english":
      return "Matnni ingliz tilida yozing.";
    case "capital":
      return `Gap bosh harf bilan boshlanadi: “${slip.word[0].toUpperCase()}${slip.word.slice(1)}”.`;
    case "i":
      return "“I” (men) har doim katta harf bilan yoziladi.";
    case "end":
      return "Gap oxiriga nuqta, so'roq yoki undov belgisini qo'ying.";
  }
}

export const K = {
  progress: (done: number, all: number) => `${done} / ${all} bajarildi`,
  done: "Bajarilgan",
  best: (score: number) => `Eng yaxshi natija: ${score}%`,
  repeat: (xp: number) => `Bajarilgan mashqni takrorlasangiz, kuniga bir marta +${xp} XP gacha.`,
  next: "Davom etish",
  check: "Tekshirish",
  toQuestions: "Savollarga o'tish",

  clip: {
    play: "Eshitish",
    pause: "To'xtatish",
    place: "Yozuvning qayeri",
    slow: "Sekinroq",
    failed: "Audio yuklanmadi. Internetni tekshirib, qayta urinib ko'ring.",
  },

  reading: {
    hint: "Notanish so'zni bosing, tarjimasi chiqadi.",
    show: "Matnni ko'rish",
    close: "Savolga qaytish",
    finished: "Matnni tushundingiz!",
  },

  listening: {
    hint: "Suhbatni diqqat bilan tinglang. Keyin savollar bo'ladi.",
    script: "Suhbat matni",
    scriptHint: "Gapni bossangiz, o'sha joydan eshitiladi.",
    finished: "Suhbatni tushundingiz!",
  },

  writing: {
    fix: "Xatolarni tuzating",
    fixed: "To'g'ri yozilishi:",
    example: "Masalan:",
    unfinished: (start: string) => `“${start}”dan keyin davom ettiring.`,
    text: "Endi kichik matn yozing",
    words: "Yordam beradigan so'zlar",
    placeholder: "Shu yerga inglizcha yozing",
    counter: (words: number, least: number) => `${words} / ${least} so'z`,
    slips: "Shularni ko'rib chiqing:",
    keep: "Shunday qoldirish",
    compare: "Namuna bilan solishtiring",
    compareHint: "Namunadagi qaysi gapni siz ham ishlatgan bo'lardingiz?",
    mine: "Sizning matningiz",
    model: "Namuna",
    edit: "Matnimni tuzataman",
    private: "Matningiz hech kimga yuborilmaydi.",
    finished: "Matningiz tayyor!",
  },

  speaking: {
    tip: "Qanday aytiladi?",
    private: "Ovozingiz faqat shu telefonda turadi va mashqdan keyin o'chadi.",
    start: "Boshlash",
    say: "Tinglang va ovoz chiqarib ayting",
    record: "Bosing va gapiring",
    asking: "Mikrofonga ruxsat bering",
    recording: "Yozilyapti… Tugatish uchun bosing",
    again: "Qayta yozish",
    mine: "Ovozim",
    model: "Namuna",
    skip: "Yozmasdan aytdim",
    refused: "Mikrofonga ruxsat yo'q. Gapni ovoz chiqarib ayting va davom eting. Ruxsatni telefon sozlamalaridan yoqish mumkin.",
    missing: "Bu yerda mikrofon ishlamaydi. Gapni ovoz chiqarib ayting va davom eting.",
    finished: "Zo'r gapirdingiz!",
  },

  exam: {
    parts: {
      reading: (n: number) => `Matn va ${n} ta savol`,
      listening: (n: number) => `Suhbat va ${n} ta savol`,
      writing: (words: number) => `Kamida ${words} so'zli matn`,
    },
    rules: (minutes: number) => [
      `Hamma qismga birga ${minutes} daqiqa beriladi.`,
      "Javoblar to'g'rimi yoki yo'qmi, oxirida bilasiz.",
      `O'tish uchun kamida ${EXAM_PASS}% kerak.`,
    ],
    prize: (xp: number) => `Birinchi marta o'tsangiz: +${xp} XP gacha va “Diplom” mukofoti`,
    start: "Sinovni boshlash",
    time: "Qolgan vaqt",
    read: "Matnni o'qing",
    listen: "Suhbatni tinglang",
    write: "Do'stingizga yozgi ta'til haqida yozing",
    text: "Matn",
    nextQuestion: "Keyingi",
    skip: "O'tkazib yuborish",
    previous: "Oldingi",
    submit: "Topshirish",
    sure: "Topshirasizmi?",
    open: (n: number) => `${n} ta savol javobsiz qoldi.`,
    short: (words: number, least: number) => `Matningiz ${words} so'z, kamida ${least} ta kerak.`,
    stay: "Sinovga qaytish",
    passed: (score: number) => `${score}%! Sinovdan o'tdingiz!`,
    failed: (score: number) => `Natijangiz: ${score}%`,
    timeOver: "Vaqt tugadi!",
    toPass: `Diplom uchun ${EXAM_PASS}% kerak. Yana urinib ko'ring!`,
    review: "Javoblaringiz",
    yours: "Sizning javobingiz:",
    none: "javob berilmagan",
    right: "To'g'ri javob:",
    checked: "Yozma qismda matn uzunligi, bosh harflar va tinish belgilari tekshirildi.",
    clean: "Uzunligi, bosh harflar va tinish belgilari joyida!",
    close: "Yopish",
  },

  ielts: {
    title: "IELTS Reading",
    /** The two exams of the page "Mock Exam" */
    tabs: { own: "Umumiy sinov", ielts: "IELTS Reading" },
    about: "Haqiqiy IELTS kabi: uchta uzun matn va 40 ta savol. Taxminiy ballingizni bilib oling!",
    practice: "IELTS formatidagi uzun matnlar. Vaqt cheklanmagan, so'zni bossangiz, tarjimasi chiqadi.",
    sameTexts: "Shu matnlar Mock Exam'dagi IELTS testlarida ham bor. Ballingizni to'g'ri bilish uchun avval testni topshiring.",
    test: (n: number) => `${n}-test`,
    facts: (questions: number, minutes: number) => `3 ta matn · ${questions} ta savol · ${minutes} daqiqa`,
    band: (band: string) => `Band ${band}`,
    continues: (minutes: number) => `Davom etyapti: ${minutes} daqiqa qoldi`,
    rules: (minutes: number, xp: number) => [
      `Uchala matnga birga ${minutes} daqiqa beriladi. Vaqtni o'zingiz taqsimlaysiz.`,
      "Matn va savollar orasida istagancha o'tish mumkin.",
      "Xato javob uchun ball olinmaydi, shuning uchun hech bir savolni bo'sh qoldirmang.",
      "Bo'sh joylarga so'zni xuddi matndagidek yozing.",
      `15 ta to'g'ri javobdan (band 5.0) birinchi marta +${xp} XP gacha.`,
    ],
    start: "Testni boshlash",
    text: "Matn",
    questions: "Savollar",
    passage: (n: number) => `${n}-matn`,
    question: (n: number) => `${n}-savol`,
    range: (from: number, to: number) => `${from}–${to}-savollar`,
    nextPassage: "Keyingi",
    answered: (n: number, all: number) => `${n} / ${all} javob`,
    leaving: {
      test: "Javoblaringiz shu telefonda saqlanadi, lekin vaqt to'xtamaydi.",
      practice: "Javoblaringiz shu telefonda saqlanadi, keyin davom ettirishingiz mumkin.",
    },
    right: (n: number, all: number) => `${all} ta savoldan ${n} tasi to'g'ri`,
    estimate: "Ball taxminiy: haqiqiy imtihonda chegaralar testdan testga biroz o'zgaradi.",
    least: "Bajarilgan hisoblanishi uchun kamida 38% kerak.",
    why: "Izoh:",
  },
};
