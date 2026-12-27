import type { Species } from "@/lib/garden";
import type { TreeIntro } from "@/lib/gifts";
import type { Hero } from "../garden/celebration";
import { formatDate } from "../profile/texts";
import { I } from "./texts";

/** The tree of a page. The next one follows after `seconds`. */
export interface TreeState {
  species?: Species;
  stage?: number;
  /** Share of the harvest that lies in the basket */
  basket?: number;
  seconds?: number;
}

export interface IntroPage {
  title: string;
  text: string;
  /** Words of the person who gave Premium */
  quote?: string;
  /** Side of the island, in radians. It grows from page to page, so that the island turns the way the finger swipes. */
  yaw: number;
  hero?: Hero;
  trees?: TreeState[];
  /** The same for pictures, which cannot grow by themselves */
  flatTrees?: TreeState[];
}

const { welcome: W, benefits: B } = I;

/** The tree grows from a seed to a big tree in a few pictures */
const GROWING: TreeState[] = Array.from({ length: 7 }, (_, stage) => ({ stage, seconds: 0.45 }));

/** A new student gets to the first lesson as fast as possible, so there is only one page before it */
const FIRST: IntroPage[] = [{ ...W.first, yaw: 0, flatTrees: GROWING }];
const WELCOME: IntroPage[] = [
  { ...W.hello, yaw: -0.9 },
  { ...W.tree, yaw: -0.15, trees: [{ stage: 1, seconds: 1.4 }, { stage: 6 }], flatTrees: GROWING },
  { ...W.coins, yaw: 0.7, hero: "coins", trees: [{ basket: 0.6 }] },
  { ...W.rating, yaw: 1.6, hero: "cup" },
];

const BENEFITS: IntroPage[] = [
  { ...B.hearts, yaw: 3.4, hero: "heart" },
  { ...B.trees, yaw: 4.2, trees: [{ species: "mandarin", seconds: 5.5 }, { species: "sunflower", seconds: 5.5 }, { species: "cherry" }] },
  { ...B.profile, yaw: 5, hero: "badge" },
];

/** What an introduction shows. `isOpen` is false until the big moment of a celebration, and `isAgain` true for whoever has opened it from the profile. */
export function getPages(intro: TreeIntro, until: string | null, isOpen: boolean, isAgain: boolean): IntroPage[] {
  if (intro.kind === "welcome") return isAgain ? WELCOME : FIRST;
  const date = until ? formatDate(until) : "";
  // The basket stands behind the tree, so that there is room for the box
  const first: Pick<IntroPage, "yaw" | "hero"> = { yaw: 2.7, hero: "badge" };
  if (!isOpen) return [{ ...I[intro.kind].before, ...first }, ...BENEFITS];
  if (intro.kind === "premium") return [{ title: I.premium.after.title, text: I.premium.after.text(date), ...first }, ...BENEFITS];
  const { title, text } = I.gift.after;
  return [{ title: title(intro.giver), text: text(date), quote: intro.message, ...first }, ...BENEFITS];
}
