// Bo'ta AI, the speaking partner in the tab "Native": the student speaks English, it answers, and explains mistakes in Uzbek. For
// everybody. It answers aloud only those with full Premium, because the voice is nearly all of what it costs.
// Shared by the server and the Mini App.

/**
 * `turns`: answers for one student on one day. `units`: what an answer costs of the 10,000 "neurons" that Cloudflare gives for
 * nothing every day. `most`: no more such answers once all students together have used so much. The mock exams need the rest, and
 * those who have paid still get answers when the others have used up theirs
 */
export const PLANS = {
  free: { turns: 5, units: 15, most: 5_500 },
  full: { turns: 15, units: 120, most: 7_000 },
};
/** Of a recording, in seconds */
export const LONGEST_LINE = 20;
/** Of a line that is written, in letters */
export const LINE_LENGTH = 200;
/** So many of the last lines are sent along, so that Bo'ta AI knows what the talk is about */
export const MEMORY = 8;

export interface Topic {
  id: string;
  emoji: string;
  /** In Uzbek */
  name: string;
  /** How it begins. scripts/bota-ai.ts records it */
  say: string;
  uz: string;
  /** Tells the AI what the talk is */
  task: string;
}

export const TOPICS: Topic[] = [
  { id: "hello", emoji: "👋", name: "Tanishuv", say: "Hi! I am so happy to see you. How are you today?", uz: "Salom! Sizni ko'rganimdan juda xursandman. Bugun qalaysiz?", task: "Getting to know each other: how they are, what they like, their pets, colours, days." },
  { id: "family", emoji: "👨‍👩‍👧", name: "Oila", say: "Let's talk about families! Do you have any brothers or sisters?", uz: "Keling, oila haqida gaplashamiz! Aka-uka yoki opa-singillaringiz bormi?", task: "The family of the student, and what they do together." },
  { id: "food", emoji: "🍲", name: "Ovqat", say: "I am hungry! What is your favourite food?", uz: "Qornim ochdi! Sevimli taomingiz nima?", task: "Food: favourite dishes, cooking, breakfast, Uzbek food." },
  { id: "study", emoji: "📚", name: "O'qish", say: "Tell me about your studies. What do you like to learn?", uz: "O'qishingiz haqida gapirib bering. Nimani o'rganishni yoqtirasiz?", task: "Studying: subjects, homework, learning English, plans for a job." },
  { id: "free-time", emoji: "⚽", name: "Bo'sh vaqt", say: "What do you like to do in your free time?", uz: "Bo'sh vaqtingizda nima qilishni yoqtirasiz?", task: "Free time: sport, games, films, music, friends." },
  { id: "travel", emoji: "✈️", name: "Sayohat", say: "Let's travel! Which country do you want to visit?", uz: "Sayohat qilamiz! Qaysi davlatga borishni xohlaysiz?", task: "Travelling: countries, places in Uzbekistan, planes, what to take along." },
  { id: "shop", emoji: "🛍️", name: "Do'konda", say: "Welcome to my shop! What would you like to buy today?", uz: "Do'konimga xush kelibsiz! Bugun nima sotib olmoqchisiz?", task: "A role play: you are the seller in a shop, the student is a customer. Talk about sizes, colours and prices, and stay in your role." },
  { id: "free", emoji: "💬", name: "Erkin mavzu", say: "What would you like to talk about today?", uz: "Bugun nima haqida gaplashishni xohlaysiz?", task: "Whatever the student wants to talk about." },
];

/** One line of the talk, as the app sends it along */
export interface Line {
  who: "student" | "bota";
  text: string;
}

export interface Answer {
  /** What the student has said, as it was heard */
  heard: string;
  /** The same in correct English, and why, in Uzbek. Both are empty if it was right */
  fix: string;
  why: string;
  say: string;
  uz: string;
  /** `say` as an MP3 in base64, or null without full Premium, or if there is no voice now */
  voice: string | null;
  /** Answers that are left today */
  left: number;
}
