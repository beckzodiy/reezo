// All texts of the tab "Native"
import type { Voice } from "@/lib/native";
import type { Side } from "@/lib/talk";

export const N = {
  title: "Native",

  progress: {
    title: "Native speakergacha",
    text: "Darslar, mashqlar va shadowing bilan o'sadi.",
  },

  speak: "Gaplashish",
  /** Said when somebody taps what has a lock */
  locked: "To'liq Premium bilan ochiladi",
  lock: "Qulflangan",

  bota: {
    title: "Bo'ta AI",
    what: "Speaking mashqi",
    text: "Inglizcha gapiring. Javob beradi, xatoni o'zbekcha tushuntiradi.",
    ask: "Nima haqida gaplashamiz?",
    rules: "Bo'ta AI sun'iy intellekt, xato qilishi mumkin. Unga familiya, manzil va telefon aytmang. Ovozingiz saqlanmaydi.",
    left: (count: number) => `Yana ${count} ta`,
    used: "Bo'ta AI bugunga charchadi. Ertaga davom etamiz!",
    voiceLocked: "Bo'ta ovozi to'liq Premium bilan ochiladi",
    speak: "Bosib, inglizcha gapiring",
    stop: "Tugatish",
    thinks: "Bo'ta o'ylayapti",
    better: "Shunday deyiladi",
    right: "To'g'ri",
    again: "Yana eshitish",
    slowly: "Sekin eshitish",
    uzbek: "O'zbekcha",
    uzbekHint: "Inglizcha qanday aytishni bilmasangiz, o'zbekcha yozing",
    uzbekPlace: "O'zbekcha yozing",
    closeWriting: "Yopish",
  },

  talk: {
    title: "Native bilan suhbat",
    soon: "Tez orada",
    /** Beside a lock */
    people: "Haqiqiy native speaker bilan inglizcha gaplashing.",
    text: "Siz bilan inglizcha gaplashadigan native speakerlarni qidiryapmiz. Topilsa, shu yerda chiqadi.",
    invite: "Native speaker bilan inglizcha yozishing yoki ovozli xabar yuboring.",
    begin: "Suhbatni boshlash",
    none: "Bu guruhda hozircha suhbatdosh yo'q. Topilsa, shu yerda chiqadi.",
    who: "Siz kimsiz?",
    whoText: "Yigitlar erkaklar bilan, qizlar ayollar bilan suhbatlashadi. Keyin o'zgartirib bo'lmaydi.",
    voices: { men: "Yigitman", women: "Qizman" } satisfies Record<Voice, string>,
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

/** The texts of a talk. Speakers read English, because they don't know Uzbek */
export const TALK = {
  student: {
    recording: "🎤 Ovozli xabar",
    isNew: "yangi",
    closed: "Suhbat yopilgan",
    rules: "Telefon, manzil va username yozmang. Yoqmagan gap bo'lsa, yuqoridagi bayroqchani bosing. Adminlar suhbatni o'qiy oladi.",
    ideas: ["Hi! Nice to meet you!", "Where are you from?", "Can you correct my mistakes, please?"],
    earlier: "Oldingi xabarlar",
    write: "Inglizcha yozing",
    send: "Yuborish",
    record: "Ovoz yozish",
    drop: "O'chirish",
    failed: "Yuborilmadi. Qayta yuborish",
    play: "Eshitish",
    stop: "To'xtatish",
    lost: "Bu yozuvni eshitib bo'lmadi. Yozuvlar 30 kundan keyin o'chadi.",
    refused: "Mikrofonga ruxsat bering",
    missing: "Mikrofon topilmadi",
    obstacles: { closed: "Bu suhbat yopilgan.", premium: "Yozish uchun to'liq Premium kerak.", gone: "Bu suhbatdosh endi yozmaydi." },
    premium: "Premium olish",
    report: "Shikoyat qilish",
    reportAsk: "Shikoyat qilinsinmi?",
    reportText: "Suhbat darrov yopiladi, adminlar uni o'qib chiqadi.",
    reportYes: "Ha, yopilsin",
    reported: "Shikoyat yuborildi. Suhbat yopildi.",
    cancel: "Bekor qilish",
    loadFailed: "Suhbatni ochib bo'lmadi.",
  },
  speaker: {
    recording: "🎤 Voice message",
    isNew: "new",
    closed: "Chat closed",
    rules: "Many students are children. Never ask for photos, phone numbers or addresses. Admins can read this chat.",
    ideas: [],
    earlier: "Earlier messages",
    write: "Write a message",
    send: "Send",
    record: "Record your voice",
    drop: "Delete",
    failed: "Not sent. Try again",
    play: "Play",
    stop: "Stop",
    lost: "This recording can't be played. Recordings are deleted after 30 days.",
    refused: "Please allow the microphone",
    missing: "No microphone found",
    obstacles: { closed: "This chat is closed.", premium: "This student's subscription has ended.", gone: "You can't write in this chat any more." },
    premium: "",
    report: "Report",
    reportAsk: "Report this student?",
    reportText: "The chat closes at once, and our admins will read it.",
    reportYes: "Yes, close it",
    reported: "Reported. The chat is closed.",
    cancel: "Cancel",
    loadFailed: "The chat could not be opened.",
  },
} satisfies Record<Side, object>;

/** What native speakers see in the tab instead of the page for students */
export const SPEAKER = {
  title: "Your chats",
  text: "Thank you for helping! Students write to you here. Short, simple English is best.",
  empty: "No messages yet. We will tell you in Telegram when a student writes.",
};
