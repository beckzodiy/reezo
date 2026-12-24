import type { GameState } from "@/lib/game";
import type { LineId } from "@/lib/soniya";
import type { Mood } from "../Mascot";

export interface Greeting {
  mood: Mood;
  text: string;
  /** What she says aloud when she is tapped */
  line?: LineId;
}

// Every list has several lines, so that she does not repeat herself
const LINES = {
  first: ["Salom, {name}! Men Soniyaman. Birinchi darsni birga qilamizmi?"],
  morning: [
    "Xayrli tong, {name}! Kunni inglizcha boshlaymizmi?",
    "Xayrli tong! Hozir yangi so'zlar oson esda qoladi.",
    "Tong otdi, {name}! Bitta dars bilan uyg'onamiz.",
  ],
  day: [
    "Salom, {name}! Besh daqiqangiz bormi?",
    "Sizni kutib turgandim, {name}!",
    "Salom! Bugun qaysi so'zlarni o'rganamiz?",
    "{name}, qisqa tanaffusda bitta dars-chi?",
  ],
  evening: [
    "Xayrli kech, {name}! Kunni yangi so'zlar bilan yakunlaymiz.",
    "Bugun nimalarni o'rgandingiz, {name}? Yana bitta dars qilamizmi?",
    "Xayrli kech! Bitta dars, keyin dam olamiz.",
  ],
  night: ["Hali uxlamadingizmi, {name}? Bitta qisqa darsga ulguramiz.", "Tun tinch, o'rganish uchun ayni payt."],
  risk: [
    "{streak} kunlik seriyangiz uzilib qolmasin! Bitta mashg'ulot yetadi.",
    "Kun tugayapti, {name}. {streak} kunlik olovni birga saqlaymiz!",
  ],
  lateRisk: [
    "Uyqum kelyapti... Avval bitta dars, keyin uxlaymiz.",
    "{streak} kunlik seriyangiz sizni kutyapti. Uxlashdan oldin bitta dars!",
  ],
  saved: ["Kecha kelmadingiz, lekin muz qalqon {streak} kunlik seriyangizni saqlab qoldi!"],
  goal: [
    "Bugungi maqsad bajarildi! Siz bilan faxrlanaman.",
    "Bugungi reja tayyor, {name}! Yana bitta dars-chi?",
    "Zo'r kun bo'ldi! Ertaga ham kutaman.",
  ],
  allDone: ["Barakalla, {name}! Hamma darslarni yakunladingiz. Endi ularni takrorlaymiz."],
};

const EVENING = 18;
const NIGHT = 21;
const MORNING = 5;

/** What Soniya says on the first page: the most important thing first. `hour` is the time in Tashkent. */
export function greet(game: GameState, name: string, goal: number, hasNext: boolean, hour: number): Greeting {
  const isNight = hour >= NIGHT || hour < MORNING;
  const isAtRisk = game.streak > 0 && !game.isTodayDone;

  const say = (kind: keyof typeof LINES, mood: Mood, line?: LineId): Greeting => {
    // Another one every day and after every lesson
    const lines = LINES[kind];
    const text = lines[(game.weekday + game.results.lessons + game.thisWeek.lessons) % lines.length];
    return { mood, line, text: text.replace("{name}", name).replace("{streak}", String(game.streak)) };
  };

  if (game.results.lessons === 0) return say("first", "hello", "hello");
  if (isAtRisk && isNight) return say("lateRisk", "sleepy", "streak");
  if (isAtRisk && hour >= EVENING) return say("risk", "sad", "streak");
  if (game.wasSaved && !game.isTodayDone) return say("saved", "cheer", "streak");
  if (game.todayXp >= goal) return say("goal", "happy", "goal");
  if (!hasNext) return say("allDone", "happy", "perfect");
  if (isNight) return say("night", "sleepy", "youCan");
  if (hour >= EVENING) return say("evening", "hello", "letsGo");
  return hour < 11 ? say("morning", "hello", "tickTock") : say("day", "hello", "letsGo");
}
