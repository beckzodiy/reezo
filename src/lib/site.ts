// The facts on the pages of the website: levels, exercises, what is free and what Premium costs. All numbers come from the
// rules of the app, so nobody has to edit them here. Only for pages that are built on the server, because the lessons are
// large: a part that runs in the browser gets what it needs from its page.

import { DECKS } from "@/components/tg/cards/memory";
import { REGIONS } from "@/components/tg/map/places";
import { COURSE_LESSONS, LEVELS } from "./course";
import { MAX_HEARTS } from "./hearts";
import { MOCK_FRIENDS } from "./mock";
import { PREMIUM_PRICE, PREMIUM_STARS } from "./premium";
import { DAYS_PER_GIFT, EARLY_GIFT, FRIENDS_PER_GIFT } from "./referrals";
import { SCENES, SKILLS } from "./skills";

/** Opens the chat first, so that the bot can write to the student later */
export const BOT = "https://t.me/Qooduqbot";

export const MISSIONS = COURSE_LESSONS.length;
/** Of all four skills */
export const EXERCISE_COUNT = Object.values(SKILLS).reduce((sum, count) => sum + count, 0);

export const LEVEL_ROWS = LEVELS.map(({ name, units }, index) => {
  const regions = REGIONS.filter(({ level }) => level === index);
  return {
    name,
    lessons: units.reduce((sum, unit) => sum + unit.lessons.length, 0),
    topics: units.slice(0, 4).map(({ title }) => title),
    picture: `/map/region-${regions[Math.min(1, regions.length - 1)].key}.webp`,
    places: regions.map((region) => region.name).join(", "),
  };
});

export const EXERCISES = [
  { picture: "reading", title: "Reading", text: `${SKILLS.reading} ta matn. Bilmagan so'zingizni bossangiz, tarjimasi chiqadi.` },
  { picture: "headphones", title: "Listening", text: `${SKILLS.listening} ta suhbat va savollar.` },
  { picture: "writing", title: "Writing", text: `${SKILLS.writing} ta yozma topshiriq, namuna bilan.` },
  { picture: "speaking", title: "Speaking", text: `${SKILLS.speaking} ta mashq: tinglang, takrorlang, o'zingizni eshiting.` },
  { picture: "flashcards", title: "Flashcards", text: `Darslardagi so'zlar ${DECKS.length} ta kartochka to'plamida.` },
  { picture: "film", title: "Film Dictation", text: `${SCENES} ta sahna: eshitganingizni yozasiz.` },
];

export interface Plan {
  name: string;
  price: string;
  about: string;
  features: string[];
  isPremium: boolean;
}

export const PLANS: Plan[] = [
  {
    name: "Bepul",
    price: "0 so'm",
    about: "",
    features: [
      `Barcha ${MISSIONS} ta missiya`,
      "Reading, Listening, Writing va Speaking mashqlari",
      "Flashcards va Film Dictation",
      "Reyting, seriya va duel",
      `${MAX_HEARTS} ta yurak: xato bittasini oladi, 4 soatda bittasi qaytadi`,
      `IELTS mock imtihoni, ${MOCK_FRIENDS} ta do'st taklif qilsangiz`,
    ],
    isPremium: false,
  },
  {
    name: "Premium",
    price: `Oyiga ${PREMIUM_STARS} Stars`,
    about: `Taxminan ${PREMIUM_PRICE}. Stars Telegramning o'zida sotib olinadi.`,
    features: [
      "Bepul tarifdagi hamma narsa",
      "Cheksiz yuraklar",
      "IELTS mock imtihoni do'st taklif qilmasdan",
      "Kunlik bonus 2 barobar",
      "Yopiq video darslar kanali",
      "Profil uchun belgi, ranglar va qisqa username",
    ],
    isPremium: true,
  },
];

export const PLANS_NOTE = `${EARLY_GIFT.friends} ta yangi do'st olib kelsangiz ${EARLY_GIFT.days} kunlik, ${FRIENDS_PER_GIFT} ta olib kelsangiz ${DAYS_PER_GIFT} kunlik Premium bepul yoqiladi. Obuna har 30 kunda o'zi yangilanadi, uni Telegram sozlamalarida bekor qilasiz. 18 yoshga to'lmagan bo'lsangiz, avval ota-onangizdan ruxsat oling.`;
