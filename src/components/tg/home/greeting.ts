import type { GameState } from "@/lib/game";
import type { Move } from "../bota/moves";

export interface Greeting {
  move: Move;
  text: string;
  /** The streak will be lost if nothing is done today */
  isWorried: boolean;
}

// Every list has several lines, so that Bo'ta does not repeat itself
const LINES = {
  first: ["Salom, {name}! Men Bo'taman. Birinchi darsni birga qilamizmi?"],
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

/** What Bo'ta says on the first page: the most important thing first. `hour` is the time in Tashkent. */
export function greet(game: GameState, name: string, goal: number, hasNext: boolean, hour: number): Greeting {
  const isNight = hour >= NIGHT || hour < MORNING;
  const isAtRisk = game.streak > 0 && !game.isTodayDone;

  const say = (kind: keyof typeof LINES, move: Move): Greeting => {
    // Another one every day and after every lesson
    const lines = LINES[kind];
    const text = lines[(game.weekday + game.results.lessons + game.thisWeek.lessons) % lines.length];
    return {
      move,
      text: text.replace("{name}", name).replace("{streak}", String(game.streak)),
      isWorried: kind === "risk" || kind === "lateRisk",
    };
  };

  if (game.results.lessons === 0) return say("first", "hello");
  if (isAtRisk && isNight) return say("lateRisk", "sleep");
  if (isAtRisk && hour >= EVENING) return say("risk", "please");
  if (game.wasSaved && !game.isTodayDone) return say("saved", "ok");
  if (game.todayXp >= goal) return say("goal", "happy");
  if (!hasNext) return say("allDone", "trophy");
  if (isNight) return say("night", "tea");
  if (hour >= EVENING) return say("evening", "hello");
  return say(hour < 11 ? "morning" : "day", "hello");
}
