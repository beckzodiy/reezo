// The journey through Uzbekistan: every two units of the course lie in one region. The pictures and the numbers in
// places.json come from scripts/city, and docs/design/map.md says how it was checked where every landmark stands.

import { COURSE, COURSE_LESSONS, LEVELS } from "@/lib/course";
import PLACES from "./places.json";

export const UNITS_PER_REGION = 2;

export interface Region {
  key: string;
  name: string;
  /** Its number, from 0 */
  index: number;
  /** Numbers of its units, from 0 */
  units: number[];
  /** Number of its level, from 0 */
  level: number;
}

const levelOf = (unit: number) => LEVELS.findIndex(({ units }) => units.includes(COURSE[unit]));

export const REGIONS: Region[] = PLACES.regions.map(({ key, name }, index) => ({
  key,
  name,
  index,
  units: [index * UNITS_PER_REGION, index * UNITS_PER_REGION + 1],
  level: levelOf(index * UNITS_PER_REGION),
}));

export const getRegion = (unit: number) => REGIONS[Math.floor(unit / UNITS_PER_REGION)];
/** The landmark beside the road of a unit: its name, and how far down it stands in percent */
export const getSight = (unit: number) => PLACES.regions[Math.floor(unit / UNITS_PER_REGION)].sights[unit % UNITS_PER_REGION];

/** 1 if the road of this unit bends to the right, and -1 if it bends to the left */
export const sideOf = (unit: number) => (unit % 2 ? -1 : 1);

/** How far from the left the road is, in percent, for a place between the top (0) and the bottom (1) of a unit */
export const roadAt = (unit: number, v: number) => 50 + sideOf(unit) * PLACES.bend * Math.sin(Math.PI * v);

/** The tile of a lesson */
export const getTile = (state: "done" | "next" | "locked", isReview?: boolean) => `/map/stop-${isReview ? "review-" : ""}${state}.webp`;

/** Loads all tiles, so that the map is complete as soon as it opens */
export function preloadTiles() {
  for (const state of ["done", "next", "locked"] as const)
    for (const isReview of [false, true]) new Image().src = getTile(state, isReview);
}

/** Where the lessons of a unit lie, in percent */
export const stopsOf = (unit: number) => PLACES.stops.map(([x, y]) => ({ x: sideOf(unit) > 0 ? x : 100 - x, y }));

export type UnitState = "done" | "open" | "locked";

/** What the map has to know about the progress. Which lesson is open is decided by the course, as always */
export function readProgress(done: string[]) {
  const current = COURSE_LESSONS.find((l) => !done.includes(l.id));
  const currentUnit = current ? COURSE.findIndex((unit) => unit.lessons.includes(current)) : -1;
  const countDone = (unit: number) => COURSE[unit].lessons.filter((l) => done.includes(l.id)).length;
  return {
    current,
    /** -1 if everything is done */
    currentUnit,
    countDone,
    stateOf: (unit: number): UnitState =>
      countDone(unit) === COURSE[unit].lessons.length ? "done" : unit === currentUnit || countDone(unit) > 0 ? "open" : "locked",
    ofRegion: ({ units }: Region) => ({
      done: units.reduce((sum, unit) => sum + countDone(unit), 0),
      all: units.reduce((sum, unit) => sum + COURSE[unit].lessons.length, 0),
    }),
  };
}

export type CourseProgress = ReturnType<typeof readProgress>;
