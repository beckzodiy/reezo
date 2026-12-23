import { tashkentDay } from "./time";

/**
 * The catalog of the collection: what there is, what it costs and who may buy it.
 * Pictures are in public/collection, drawings of gifts in public/tg, and all texts in
 * components/tg/collection/texts.ts.
 * What the students own is in the database, see collectionStore.ts.
 */

export const CATEGORIES = ["cars", "beauty", "mushrooms", "gifts"] as const;
export type Category = (typeof CATEGORIES)[number];

/** Who may buy an item. This has nothing to do with its price. */
export type Access =
  | { type: "free" }
  | { type: "premium" }
  /** Only so many for all students together */
  | { type: "limited"; total: number }
  /** From one day to another, both included, in Tashkent */
  | { type: "event"; from: string; until: string };

/** A color of a car, for example. Each has a picture and a background of its own. */
export interface Variant {
  id: string;
  /** From the middle of the background to its edge. A single color only tints the surface of the app. */
  background: [string, string] | [string];
}

export interface CatalogItem {
  id: string;
  category: Category;
  /** In QCOIN */
  price: number;
  access: Access;
  /** Each piece has an id and a number of its own, or one entry counts all pieces of a student */
  kind: "single" | "counted";
  /** The first one is seen in the shop */
  variants: Variant[];
}

const FREE: Access = { type: "free" };

/** Each color of a car with its background */
const car = (id: string, price: number, colors: Record<string, [string, string]>, access: Access = FREE): CatalogItem => ({
  id,
  category: "cars",
  price,
  access,
  kind: "single",
  variants: Object.entries(colors).map(([color, background]) => ({ id: color, background })),
});
const beauty = (id: string, price: number, background: [string, string], access: Access = FREE): CatalogItem => ({
  id,
  category: "beauty",
  price,
  access,
  kind: "single",
  variants: [{ id: "classic", background }],
});
const mushroom = (id: string, price: number, background: [string, string], access: Access = FREE): CatalogItem => ({
  id,
  category: "mushrooms",
  price,
  access,
  kind: "single",
  variants: [{ id: "classic", background }],
});
const gift = (id: string, price: number, tint: string): CatalogItem => ({
  id,
  category: "gifts",
  price,
  access: FREE,
  kind: "counted",
  variants: [{ id: "classic", background: [tint] }],
});

export const CATALOG: readonly CatalogItem[] = [
  car("malibu-2", 300, { silver: ["#3d5a8a", "#16243f"] }),
  car("captiva", 260, { red: ["#5f7189", "#2b3644"] }),
  car("tracker", 240, { white: ["#2f7a7a", "#123c3e"] }),
  car("onix", 200, { white: ["#2f7a57", "#0f3a28"] }),
  car("cobalt", 170, { graphite: ["#cfd4da", "#8b939d"] }),
  car("gentra", 160, { red: ["#8d949e", "#4b515a"], black: ["#b4bac2", "#747b86"] }),
  car("nexia-3", 140, { blue: ["#8a7f76", "#443c36"], graphite: ["#cdbca6", "#94816b"] }),
  car("lacetti", 130, { white: ["#8d9170", "#474a35"] }),
  car("nexia-2", 110, { champagne: ["#7f9cbb", "#476484"] }),
  car("nexia-1", 100, { green: ["#94404f", "#481824"], cherry: ["#e4dccd", "#b5a78f"] }, { type: "limited", total: 500 }),

  beauty("dyson", 130, ["#a99bc4", "#5b4a78"]),
  beauty("styler", 110, ["#dcc79f", "#9c8354"]),
  beauty("perfume", 90, ["#c0cedb", "#7d92a6"], { type: "premium" }),
  beauty("lipstick", 60, ["#dba9a7", "#9c5b60"]),
  beauty("mascara", 50, ["#666b74", "#2c2f35"]),
  beauty("nail-polish", 45, ["#e6bcc0", "#a8606f"]),

  mushroom("golden", 120, ["#5f418c", "#2a1748"], { type: "limited", total: 100 }),
  mushroom("blue", 80, ["#f2aa66", "#c96f28"]),
  mushroom("amanita", 65, ["#426b4f", "#1c3a29"]),
  mushroom("lions-mane", 60, ["#62666e", "#2d3035"]),
  mushroom("morel", 50, ["#868c5a", "#4d5330"]),
  mushroom("chanterelle", 45, ["#86a1b8", "#4e6c86"]),
  mushroom("porcini", 40, ["#e0ccab", "#b39a72"]),
  mushroom("enoki", 35, ["#c2d0dc", "#7d92a6"]),
  mushroom("shiitake", 30, ["#81364a", "#421522"]),
  mushroom("oyster", 30, ["#d0c7e4", "#9a8cbd"]),

  gift("ring", 100, "#f2c94c"),
  gift("gem", 100, "#1cb0f6"),
  gift("trophy", 70, "#ffa928"),
  gift("cake", 60, "#ff8fa3"),
  gift("roses", 50, "#58cc02"),
  gift("gift", 25, "#ff5a5f"),
  gift("teddy", 15, "#c98a4b"),
];

export const getItem = (id: unknown): CatalogItem | undefined => CATALOG.find((item) => item.id === id);

/** A variant that is no longer sold can still be owned, so there is always one to show. */
export const getVariant = (item: CatalogItem, id: string): Variant =>
  item.variants.find((v) => v.id === id) ?? item.variants[0];

export function isOnSale({ access }: CatalogItem, today = tashkentDay()): boolean {
  return access.type !== "event" || (access.from <= today && today <= access.until);
}

/** What a student owns */
export interface Collectible {
  /** Unique among everything that was ever bought */
  id: string;
  item: string;
  variant: string;
  /** 1 for the first one that anybody bought, 2 for the second and so on */
  number: number;
  quantity: number;
  /** QCOIN for all pieces */
  paid: number;
  /** Everybody can see it, unless it is hidden */
  onProfile: boolean;
  hidden: boolean;
  /** Only the owner can read it */
  note: string;
  /** In milliseconds */
  createdAt: number;
}

/** What others may know about it */
export type PublicCollectible = Pick<Collectible, "id" | "item" | "variant" | "number" | "quantity" | "createdAt">;

export interface PublicProfile {
  /** First name only */
  name: string;
  photoUrl: string | null;
  isPremium: boolean;
  /** Only what the student shows to others */
  items: PublicCollectible[];
}

export const NOTE_LENGTH = 120;

/** QD-7K3M-9XQ2-B4TN is easier to read and to say than twelve signs in a row */
export const formatId = (id: string) => `QD-${id.match(/.{4}/g)!.join("-")}`;
