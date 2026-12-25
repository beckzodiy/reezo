// The journey through Uzbekistan: every three units of the course lie in one region. The pictures and the numbers in
// places.json come from scripts/city, and docs/design/map.md says how it was checked where every landmark stands.

import { COURSE, LEVELS, type CourseLesson } from "@/lib/course";
import { findPlace, type CourseState } from "@/lib/coursePlace";
import PLACES from "./places.json";

export const UNITS_PER_REGION = 3;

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
  units: Array.from({ length: UNITS_PER_REGION }, (_, i) => index * UNITS_PER_REGION + i),
  level: levelOf(index * UNITS_PER_REGION),
}));

export const getRegion = (unit: number) => REGIONS[Math.floor(unit / UNITS_PER_REGION)];
/** The landmark beside the road of a unit: its name, and how far down it stands in percent */
export const getSight = (unit: number) => PLACES.regions[Math.floor(unit / UNITS_PER_REGION)].sights[unit % UNITS_PER_REGION];
/** Goes up when the pictures are drawn again: phones and the network keep what lies at an address for a week, see public/_headers */
const EDITION = 2;
/** The part of the map that belongs to a unit. A unit keeps its picture when others are put before it */
export const getPicture = (unit: number, isDark: boolean) =>
  `/map/${COURSE[unit].number}${isDark ? "-night" : ""}.webp?v=${EDITION}`;

/** 1 if the road of this unit bends to the right, -1 if it bends to the left, and 0 if it bends to the right and then to the left */
export const sideOf = (unit: number) => [1, -1, 0][unit % UNITS_PER_REGION];

/** How far from the left the road is, in percent, for a place between the top (0) and the bottom (1) of a unit */
export function roadAt(unit: number, v: number): number {
  const side = sideOf(unit);
  const away = side ? side * Math.sin(Math.PI * v) : Math.sin(2 * Math.PI * v) / 2;
  return Math.round((50 + PLACES.bend * away) * 100) / 100;
}

export type StopState = "done" | "next" | "open" | "locked";

/** The tile of a lesson */
export const getTile = (state: StopState, isReview?: boolean) => `/map/stop-${isReview ? "review-" : ""}${state}.webp`;

/** Loads all tiles, so that the map is complete as soon as it opens */
export function preloadTiles() {
  for (const state of ["done", "next", "open", "locked"] as const)
    for (const isReview of [false, true]) new Image().src = getTile(state, isReview);
}

/** Where the lessons of a unit lie, in percent */
export const stopsOf = (unit: number) => PLACES.stops.map((y) => ({ x: roadAt(unit, y / 100), y }));

export type UnitState = "done" | "open" | "locked";

/** The numbers of all lessons, from 0 */
const NUMBERS = new Map(COURSE.flatMap((unit) => unit.lessons).map((lesson, i) => [lesson, i]));

/** What the map has to know about the progress. Which lessons are open is decided by the course, see coursePlace.ts */
export function readProgress(state: CourseState) {
  const { current, last } = findPlace(state);
  const done = new Set(state.courseDone);
  const currentUnit = current ? COURSE.findIndex((unit) => unit.lessons.includes(current)) : -1;
  const isOpen = (lesson: CourseLesson) => NUMBERS.get(lesson)! <= last;
  const countDone = (unit: number) => COURSE[unit].lessons.filter((l) => done.has(l.id)).length;
  const stateOf = (unit: number): UnitState =>
    countDone(unit) === COURSE[unit].lessons.length ? "done" : isOpen(COURSE[unit].lessons[0]) ? "open" : "locked";
  return {
    current,
    /** -1 if everything is done */
    currentUnit,
    countDone,
    stateOf,
    /** Nothing is done there, but right before and behind it. So the unit has come into the course later */
    isNew: (unit: number) =>
      unit > 0 && unit < COURSE.length - 1 && countDone(unit) === 0 && countDone(unit - 1) > 0 && countDone(unit + 1) > 0,
    stateOfLesson: (lesson: CourseLesson): StopState =>
      done.has(lesson.id) ? "done" : lesson === current ? "next" : isOpen(lesson) ? "open" : "locked",
    ofRegion: ({ units }: Region) => ({
      done: units.reduce((sum, unit) => sum + countDone(unit), 0),
      all: units.reduce((sum, unit) => sum + COURSE[unit].lessons.length, 0),
    }),
  };
}

export type CourseProgress = ReturnType<typeof readProgress>;
