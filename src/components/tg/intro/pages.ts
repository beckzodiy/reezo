import type { Intro } from "@/lib/gifts";
import type { Move } from "../bota/moves";
import { formatDate } from "../profile/texts";
import { I } from "./texts";

/** Everything but the news, which have a sheet of their own */
export type PagedIntro = Exclude<Intro, { kind: "news" }>;

/** Pictures in public/intro */
export type Hero = "cup" | "heart" | "badge";

export interface IntroPage {
  title: string;
  text: string;
  /** Words of the person who gave Premium */
  quote?: string;
  /** What Bo'ta does in front of the town. Otherwise there is a picture */
  move?: Move;
  hero?: Hero;
}

const { welcome: W, benefits: B } = I;

/** A new student gets to the first lesson as fast as possible, so there is only one page before it */
const FIRST: IntroPage[] = [{ ...W.first, move: "hello" }];
const WELCOME: IntroPage[] = [
  { ...W.hello, move: "hello" },
  { ...W.map, move: "walk" },
  { ...W.streak, move: "streak" },
  { ...W.rating, move: "trophy" },
];

const BENEFITS: IntroPage[] = [
  { ...B.hearts, hero: "heart" },
  { ...B.profile, hero: "badge" },
];

/** What an introduction shows. `isOpen` is false until the big moment of a celebration, and `isAgain` true for whoever has opened it from the profile. */
export function getPages(intro: PagedIntro, until: string | null, isOpen: boolean, isAgain: boolean): IntroPage[] {
  if (intro.kind === "welcome") return isAgain ? WELCOME : FIRST;
  if (!isOpen) return [I[intro.kind].before, ...BENEFITS];
  const date = until ? formatDate(until) : "";
  if (intro.kind === "premium") return [{ title: I.premium.after.title, text: I.premium.after.text(date), hero: "badge" }, ...BENEFITS];
  const { title, text } = I.gift.after;
  return [{ title: title(intro.giver), text: text(date), quote: intro.message, hero: "badge" }, ...BENEFITS];
}
