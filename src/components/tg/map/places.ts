// The journey: the units of A1, A2 and B1 lie in the regions of Uzbekistan, the ones of B2 and C1 in other countries. The
// pictures and the numbers in places.json come from scripts/city, and docs/design/map.md says how it was checked where every
// landmark stands.

import { COURSE, LEVELS, type CourseLesson } from "@/lib/course";
import { findPlace, type CourseState } from "@/lib/coursePlace";
import PLACES from "./places.json";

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

let count = 0;
/** Every region has as many units as landmarks */
export const REGIONS: Region[] = PLACES.regions.map(({ key, name, sights }, index) => {
  const units = sights.map(() => count++);
  return { key, name, index, units, level: levelOf(units[0]) };
});

const REGION_OF = REGIONS.flatMap((region) => region.units.map(() => region));
export const getRegion = (unit: number) => REGION_OF[unit];
/** All units of a level */
export const unitsOf = (level: number) => REGIONS.filter((region) => region.level === level).flatMap((region) => region.units);
/** The number of a unit in its region, from 0 */
const placeOf = (unit: number) => unit - getRegion(unit).units[0];
/** The landmark beside the road of a unit: its name, and how far down it stands in percent */
export const getSight = (unit: number) => PLACES.regions[getRegion(unit).index].sights[placeOf(unit)];
/** Goes up when the pictures are drawn again: phones and the network keep what lies at an address for a week, see public/_headers */
export const EDITION = 5;
/** Size of a picture of the map */
export const PICTURE = { width: 1080, height: 1680 };
/** The same for the pictures with snow, which are only seen in the New Year mode */
const SNOW_EDITION = 1;
/** The part of the map that belongs to a unit. A unit keeps its picture when others are put before it */
export const getPicture = (unit: number, isDark: boolean, hasSnow: boolean) =>
  `/map/${COURSE[unit].number}${hasSnow ? "-snow" : ""}${isDark ? "-night" : ""}.webp?v=${hasSnow ? SNOW_EDITION : EDITION}`;
/** The small picture of a region */
export const getRegionPicture = ({ key }: Region, hasSnow: boolean) => `/map/region-${key}${hasSnow ? `-snow.webp?v=${SNOW_EDITION}` : ".webp"}`;

/** 1 if the road of this unit bends to the right, -1 if it bends to the left, and 0 if it bends to the right and then to the left */
export const sideOf = (unit: number) => [1, -1, 0, 0][placeOf(unit)];
/** On which side of the road the landmark of this unit stands: always on the inside of a bend. 1 is right, -1 is left */
export const sightSideOf = (unit: number) => [-1, 1, -1, 1][placeOf(unit)];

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
  const place = current ? currentUnit : COURSE.length - 1;
  const isOpen = (lesson: CourseLesson) => NUMBERS.get(lesson)! <= last;
  const countDone = (unit: number) => COURSE[unit].lessons.filter((l) => done.has(l.id)).length;
  const stateOf = (unit: number): UnitState =>
    countDone(unit) === COURSE[unit].lessons.length ? "done" : isOpen(COURSE[unit].lessons[0]) ? "open" : "locked";
  const sumUp = (units: number[]) => ({
    done: units.reduce((sum, unit) => sum + countDone(unit), 0),
    all: units.reduce((sum, unit) => sum + COURSE[unit].lessons.length, 0),
  });
  return {
    current,
    /** -1 if everything is done */
    currentUnit,
    /** Where the student is on the map: at the end if everything is done */
    place,
    /** The level that the student is learning at the moment, from 0 */
    level: levelOf(place),
    countDone,
    stateOf,
    /** Nothing is done there, but right before and behind it. So the unit has come into the course later */
    isNew: (unit: number) =>
      unit > 0 && unit < COURSE.length - 1 && countDone(unit) === 0 && countDone(unit - 1) > 0 && countDone(unit + 1) > 0,
    stateOfLesson: (lesson: CourseLesson): StopState =>
      done.has(lesson.id) ? "done" : lesson === current ? "next" : isOpen(lesson) ? "open" : "locked",
    ofRegion: ({ units }: Region) => sumUp(units),
    ofLevel: (level: number) => sumUp(unitsOf(level)),
  };
}

export type CourseProgress = ReturnType<typeof readProgress>;
