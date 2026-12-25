// What the hand feels while Bo'ta moves: its jumps, its steps and the drum. The times are those of scripts/bota/sounds.py

import type { Score } from "@/lib/haptics";
import type { Move } from "./moves";

/** Only the movements that are heard somewhere */
export const KNOCKS: Partial<Record<Move, Score>> = {
  // ─── In lessons ───
  /** Jumps twice, and lands on both feet */
  cheer: {
    130: "light", 240: "tick", 310: "tick", 380: "light", 660: "heavy", 730: "tick",
    930: "light", 1040: "tick", 1110: "light", 1180: "medium", 1460: "heavy", 1530: "tick",
  },
  /** Turns in the air, lands, and the stars fall */
  star: {
    180: "medium", 300: "tick", 410: "tick", 520: "tick", 630: "tick", 740: "tick", 880: "heavy", 955: "light", 1030: "light",
    1105: "light", 1180: "tick", 1255: "tick", 1550: "tick", 1700: "tick",
  },
  /** To the rhythm of a doira */
  dance: {
    0: "medium", 250: "light", 375: "tick", 500: "medium", 625: "tick", 750: "light", 875: "tick",
    1000: "heavy", 1250: "light", 1375: "tick", 1500: "medium", 1625: "tick", 1750: "light", 1875: "tick", 2000: "heavy",
  },
  /** Lifts the cup, twice */
  trophy: {
    0: "light", 100: "light", 200: "medium", 320: "heavy", 410: "tick", 480: "tick", 640: "soft",
    800: "light", 900: "light", 1000: "medium", 1120: "heavy", 1210: "tick", 1280: "tick", 1440: "soft",
  },
  /** Throws its hat, and lands */
  grad: {
    120: "light", 550: "tick", 700: "tick", 850: "tick", 1000: "tick", 1360: "heavy", 1520: "light", 1620: "light", 1720: "medium",
    1860: "heavy", 1960: "tick",
  },
  /** Lifts the barbell, and puts it down */
  strong: { 300: "soft", 450: "soft", 600: "soft", 720: "heavy", 980: "tick", 1100: "light", 1220: "light", 1400: "medium", 2030: "heavy", 2110: "soft" },
  /** The paper rustles, and the present jumps out */
  gift: {
    150: "tick", 235: "tick", 320: "tick", 405: "tick", 490: "soft", 575: "soft", 660: "soft", 970: "heavy", 1050: "light", 1130: "tick",
    1210: "light", 1290: "tick", 1360: "light", 1550: "medium", 2590: "light",
  },
  /** Tears fall */
  cry: { 0: "soft", 270: "tick", 400: "soft", 670: "tick", 800: "soft", 1070: "tick", 1200: "soft", 1470: "tick" },
  please: { 100: "soft", 340: "light", 1300: "soft", 1540: "light" },
  /** Its heart beats */
  love: { 50: "medium", 300: "soft", 1050: "medium", 1300: "soft" },

  // ─── When it is tapped ───
  laugh: Object.fromEntries(Array.from({ length: 14 }, (_, i) => [i * 100, i % 2 ? "tick" : "light"] as const)),
  ok: { 420: "medium", 620: "tick", 700: "light" },
  shock: { 320: "heavy", 420: "tick", 510: "tick", 600: "tick", 690: "tick", 780: "tick", 870: "medium" },
  tea: { 420: "light", 660: "tick", 780: "tick", 900: "tick", 1020: "soft", 2740: "light" },
};
