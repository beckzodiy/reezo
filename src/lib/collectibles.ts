/**
 * The things that students bought in the market with QCOIN. It was closed on 29 December 2026, and who owns something keeps it.
 * Pictures are in public/collection, drawings of gifts in public/tg, and all texts in components/tg/collection/texts.ts.
 * What the students own is in the database, see collectionStore.ts.
 */

export const CATEGORIES = ["cars", "beauty", "mushrooms", "gifts"] as const;
export type Category = (typeof CATEGORIES)[number];

/** A color of a car, for example. Each has a picture and a background of its own. */
export interface Variant {
  id: string;
  /** From the middle of the background to its edge. A single color only tints the surface of the app. */
  background: [string, string] | [string];
}

export interface CatalogItem {
  id: string;
  category: Category;
  /** Each piece has an id and a number of its own, or one entry counts all pieces of a student */
  kind: "single" | "counted";
  variants: Variant[];
}

/** Each color of a car with its background */
const car = (id: string, colors: Record<string, [string, string]>): CatalogItem => ({
  id,
  category: "cars",
  kind: "single",
  variants: Object.entries(colors).map(([color, background]) => ({ id: color, background })),
});
const beauty = (id: string, ...background: [string, string]): CatalogItem => ({
  id,
  category: "beauty",
  kind: "single",
  variants: [{ id: "classic", background }],
});
const mushroom = (id: string, ...background: [string, string]): CatalogItem => ({
  id,
  category: "mushrooms",
  kind: "single",
  variants: [{ id: "classic", background }],
});
const gift = (id: string, tint: string): CatalogItem => ({
  id,
  category: "gifts",
  kind: "counted",
  variants: [{ id: "classic", background: [tint] }],
});

export const CATALOG: readonly CatalogItem[] = [
  car("malibu-2", { silver: ["#3d5a8a", "#16243f"] }),
  car("captiva", { red: ["#5f7189", "#2b3644"] }),
  car("tracker", { white: ["#2f7a7a", "#123c3e"] }),
  car("onix", { white: ["#2f7a57", "#0f3a28"] }),
  car("cobalt", { graphite: ["#cfd4da", "#8b939d"] }),
  car("gentra", { red: ["#8d949e", "#4b515a"], black: ["#b4bac2", "#747b86"] }),
  car("nexia-3", { blue: ["#8a7f76", "#443c36"], graphite: ["#cdbca6", "#94816b"] }),
  car("lacetti", { white: ["#8d9170", "#474a35"] }),
  car("nexia-2", { champagne: ["#7f9cbb", "#476484"] }),
  car("nexia-1", { green: ["#94404f", "#481824"], cherry: ["#e4dccd", "#b5a78f"] }),

  beauty("dyson", "#a99bc4", "#5b4a78"),
  beauty("styler", "#dcc79f", "#9c8354"),
  beauty("perfume", "#c0cedb", "#7d92a6"),
  beauty("lipstick", "#dba9a7", "#9c5b60"),
  beauty("mascara", "#666b74", "#2c2f35"),
  beauty("nail-polish", "#e6bcc0", "#a8606f"),

  mushroom("golden", "#5f418c", "#2a1748"),
  mushroom("blue", "#f2aa66", "#c96f28"),
  mushroom("amanita", "#426b4f", "#1c3a29"),
  mushroom("lions-mane", "#62666e", "#2d3035"),
  mushroom("morel", "#868c5a", "#4d5330"),
  mushroom("chanterelle", "#86a1b8", "#4e6c86"),
  mushroom("porcini", "#e0ccab", "#b39a72"),
  mushroom("enoki", "#c2d0dc", "#7d92a6"),
  mushroom("shiitake", "#81364a", "#421522"),
  mushroom("oyster", "#d0c7e4", "#9a8cbd"),

  gift("ring", "#f2c94c"),
  gift("gem", "#1cb0f6"),
  gift("trophy", "#ffa928"),
  gift("cake", "#ff8fa3"),
  gift("roses", "#58cc02"),
  gift("gift", "#ff5a5f"),
  gift("teddy", "#c98a4b"),
];

export const getItem = (id: unknown): CatalogItem | undefined => CATALOG.find((item) => item.id === id);

/** A variant that is no longer sold can still be owned, so there is always one to show. */
export const getVariant = (item: CatalogItem, id: string): Variant =>
  item.variants.find((v) => v.id === id) ?? item.variants[0];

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

export const NOTE_LENGTH = 120;

/** QD-7K3M-9XQ2-B4TN is easier to read and to say than twelve signs in a row */
export const formatId = (id: string) => `QD-${id.match(/.{4}/g)!.join("-")}`;
