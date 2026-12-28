import { getRequestContext } from "@cloudflare/next-on-pages";
import {
  afterHarvest,
  age,
  bringsChest,
  care,
  FREE_SPECIES,
  getChances,
  getGrowthFactor,
  grow,
  HARVEST,
  isBasketFull,
  isUseful,
  pickSupply,
  RIPE_FROM,
  RULES,
  see,
  type GardenState,
  type SeenTree,
  type Species,
  type Supplies,
  type Supply,
  type Tree,
} from "./garden";
import type { LearningEvent } from "./learning";
import { tashkentDay } from "./time";
import { XP, type Learning } from "./xp";

/** The numbers of a garden at the moment `updatedAt`. What has happened since then is worked out when it is read. */
interface GardenRow extends Tree, Supplies {
  species: Species;
  harvests: number;
  counted: number;
  day: string | null;
  dayPoints: number;
  requestId: string | null;
  version: number;
  updatedAt: number;
}

type FinishedLesson = Pick<LearningEvent, "ref" | "day"> & { kind: Learning };

interface Chest {
  source: string;
  openedAt: number | null;
}

function d1() {
  return getRequestContext().env.DB;
}

// The columns that change, in the order of toValues()
const COLUMNS = [
  "species", "growth", "hydration", "nutrition", "health", "fruit", "basket", "harvests",
  "water", "food", "medicine", "counted", "day", "dayPoints", "requestId", "updatedAt",
] as const;

const toValues = (g: GardenRow) => COLUMNS.map((column) => g[column]);

const LEARNING_KINDS = Object.keys(XP).map((kind) => `'${kind}'`).join(", ");
/** Old lessons and mistakes, and flashcards */
const isPractice = (kind: string) => kind === "practice" || kind === "mistakes" || kind === "cards";

/** What somebody else has read anyway: all events of the student, with their place in the table */
type Known = Promise<(LearningEvent & { rowid: number })[]>;

const isLesson = <E extends LearningEvent>(event: E): event is E & FinishedLesson => event.kind in XP;

/**
 * Lessons, unopened chests and the garden as they are stored, all from the same moment. With `known` the lessons may be from a
 * moment before or after. That is fine: they only ever get more, and what is new is saved only if nobody was faster.
 */
async function read(userId: string, known?: Known) {
  const db = d1();
  if (known) {
    const [events, [gardens, chests]] = await Promise.all([
      known,
      db.batch([
        db.prepare("SELECT * FROM gardens WHERE userId = ?").bind(userId),
        db.prepare("SELECT source, openedAt FROM chests WHERE userId = ? AND openedAt IS NULL").bind(userId),
      ]),
    ]);
    const garden = (gardens.results[0] as GardenRow | undefined) ?? null;
    const lessons = events.filter(isLesson).sort((a, b) => a.rowid - b.rowid);
    return { garden, lessons: lessons.slice(garden?.counted ?? 0), chests: chests.results as Chest[] };
  }
  const [gardens, lessons, chests] = await db.batch([
    db.prepare("SELECT * FROM gardens WHERE userId = ?").bind(userId),
    // Rows are never deleted one by one, so the number of counted ones tells which are new
    db
      .prepare(
        `SELECT kind, ref, day FROM xp_events
         WHERE userId = ? AND kind IN (${LEARNING_KINDS})
         ORDER BY rowid LIMIT -1 OFFSET coalesce((SELECT counted FROM gardens WHERE userId = ?), 0)`
      )
      .bind(userId, userId),
    db.prepare("SELECT source, openedAt FROM chests WHERE userId = ? AND openedAt IS NULL").bind(userId),
  ]);
  return {
    garden: (gardens.results[0] as GardenRow | undefined) ?? null,
    lessons: lessons.results as FinishedLesson[],
    chests: chests.results as Chest[],
  };
}

/** The first garden of a student. Lessons from before count too, so that nobody starts again with a seedling. */
async function plant(userId: string, lessons: FinishedLesson[]) {
  const { supplies, ...start } = RULES.start;
  const garden: GardenRow = {
    ...start,
    ...supplies,
    species: FREE_SPECIES,
    growth: Math.min(RIPE_FROM, lessons.filter((l) => !isPractice(l.kind)).length),
    health: 100,
    fruit: 100,
    basket: 0,
    harvests: 0,
    counted: lessons.length,
    day: lessons[lessons.length - 1]?.day ?? null,
    dayPoints: 0,
    requestId: null,
    version: 1,
    updatedAt: Date.now(),
  };
  await d1()
    .prepare(
      `INSERT OR IGNORE INTO gardens (userId, version, ${COLUMNS.join(", ")})
       VALUES (?, 1, ${COLUMNS.map(() => "?").join(", ")})`
    )
    .bind(userId, ...toValues(garden))
    .run();
}

const isDayAfter = (day: string, before: string | null) =>
  before !== null && Date.parse(day) - Date.parse(before) === 24 * 60 * 60 * 1000;

/** Lets the tree grow for one lesson. Returns whether the lesson also brings a chest. */
function count(g: GardenRow, lesson: FinishedLesson, userId: string): boolean {
  // Water comes out of chests, and they are rare. Whoever learns must not see the tree dry out because of that
  if (g.hydration < RULES.health.dryBelow && g.water === 0) Object.assign(g, care(g, "water"));
  const { points, habit, perDay } = RULES.growth;
  const isFirst = lesson.day !== g.day;
  const extra = isFirst && isDayAfter(lesson.day, g.day) ? habit : 0;
  if (isFirst) [g.day, g.dayPoints] = [lesson.day, 0];
  const earned = Math.min((points[lesson.kind] + extra) * getGrowthFactor(g), perDay - g.dayPoints);
  g.dayPoints += earned;
  Object.assign(g, grow(g, earned));
  return bringsChest(userId, g.counted++) && getChances(g, g) !== null;
}

/** A statement that does nothing if another request has changed the garden in the meantime */
type Guarded = (sql: string, ...values: (string | number | null)[]) => D1PreparedStatement;

interface Change<T> {
  result: T;
  /** Saves the garden together with these statements. Without the list nothing has changed. */
  save?: D1PreparedStatement[];
}

/**
 * Brings the garden up to date with the time and the finished lessons, and then changes it.
 * Everything is saved in one transaction. If another request was faster, all of it starts again.
 */
async function edit<T>(
  userId: string,
  change: (g: GardenRow, chests: Chest[], guarded: Guarded) => Change<T>,
  known?: Known
): Promise<{ garden: GardenRow; chests: number; result: T }> {
  const db = d1();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { garden: g, lessons, chests } = await read(userId, attempt === 0 ? known : undefined);
    if (!g) {
      await plant(userId, lessons);
      continue;
    }
    const { version } = g;
    const guarded: Guarded = (sql, ...values) =>
      db.prepare(`${sql} (SELECT version FROM gardens WHERE userId = ?) = ?`).bind(...values, userId, version);

    const now = Date.now();
    Object.assign(g, age(g, now - g.updatedAt), { updatedAt: now });
    const statements: D1PreparedStatement[] = [];
    for (const lesson of lessons) {
      if (!count(g, lesson, userId)) continue;
      const source = `${lesson.kind} ${lesson.ref}`;
      chests.push({ source, openedAt: null });
      statements.push(
        guarded("INSERT OR IGNORE INTO chests (userId, source, day) SELECT ?, ?, ? WHERE", userId, source, lesson.day)
      );
    }

    const { result, save } = change(g, chests, guarded);
    const reply = { garden: g, chests: chests.filter((c) => c.openedAt === null).length, result };
    if (!save && lessons.length === 0) return reply;
    const saved = await db.batch([
      ...statements,
      ...(save ?? []),
      db
        .prepare(
          `UPDATE gardens SET ${COLUMNS.map((column) => `${column} = ?`).join(", ")}, version = version + 1
           WHERE userId = ? AND version = ?`
        )
        .bind(...toValues(g), userId, version),
    ]);
    if (saved[saved.length - 1].meta.changes === 1) return reply;
  }
  throw new Error("The garden is changed by too many requests at once");
}

function toState({ garden: g, chests }: { garden: GardenRow; chests: number }, isPremium: boolean): GardenState {
  return {
    species: isPremium ? g.species : FREE_SPECIES,
    chosen: g.species,
    growth: g.growth,
    hydration: g.hydration,
    nutrition: g.nutrition,
    health: g.health,
    fruit: g.fruit,
    basket: g.basket,
    supplies: { water: g.water, food: g.food, medicine: g.medicine },
    chests,
    harvests: g.harvests,
  };
}

export const getGarden = async (userId: string, isPremium: boolean, known?: Known) =>
  toState(await edit(userId, () => ({ result: null }), known), isPremium);

/** The tree of any student as it is now. Looking at it changes nothing. Null if there is no garden yet. */
export async function seeTree(userId: string, isPremium: boolean): Promise<SeenTree | null> {
  const g = await d1().prepare("SELECT * FROM gardens WHERE userId = ?").bind(userId).first<GardenRow>();
  return g && see(age(g, Date.now() - g.updatedAt), isPremium ? g.species : FREE_SPECIES);
}

// ─── What a student can do ───

export type GardenAction =
  | { action: "species"; species: Species }
  | { action: "use"; item: Supply }
  | { action: "openChest" }
  | { action: "sell" };

/** Why something could not be done */
export type Refusal = "premium" | "empty" | "useless" | "noChest" | "noRoom" | "notFull";

export interface GardenReply {
  garden: GardenState;
  /** What was in the chest */
  item?: Supply;
}

/** Does one thing in the garden. The same `requestId` never does it twice, however often it is sent. */
export async function actInGarden(
  userId: string,
  isPremium: boolean,
  requestId: string,
  command: GardenAction
): Promise<GardenReply | Refusal> {
  const now = Date.now();
  const outcome = await edit<{ refused?: Refusal; item?: Supply }>(userId, (g, chests, guarded) => {
    if (g.requestId === requestId) return { result: {} };
    const refuse = (refused: Refusal) => ({ result: { refused } });
    const save: D1PreparedStatement[] = [];
    let item: Supply | undefined;

    switch (command.action) {
      case "species":
        if (command.species !== FREE_SPECIES && !isPremium) return refuse("premium");
        g.species = command.species;
        break;

      case "use":
        if (g[command.item] < 1) return refuse("empty");
        if (!isUseful(g, command.item)) return refuse("useless");
        Object.assign(g, care(g, command.item));
        g[command.item]--;
        break;

      case "openChest": {
        const chest = chests.find((c) => c.openedAt === null);
        const chances = getChances(g, g);
        if (!chest) return refuse("noChest");
        if (!chances) return refuse("noRoom");
        item = pickSupply(chances, crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32);
        g[item]++;
        chest.openedAt = now;
        save.push(
          guarded("UPDATE chests SET item = ?, openedAt = ? WHERE userId = ? AND source = ? AND", item, now, userId, chest.source)
        );
        break;
      }

      case "sell": {
        if (!isBasketFull(g)) return refuse("notFull");
        const species = isPremium ? g.species : FREE_SPECIES;
        g.harvests++;
        Object.assign(g, afterHarvest(g));
        // The number of the harvest makes it impossible to sell the same basket twice
        save.push(
          guarded(
            "INSERT INTO coin_events (userId, kind, ref, amount, detail, createdAt) SELECT ?, 'harvest', ?, ?, ?, ? WHERE",
            userId, String(g.harvests), HARVEST[species].price, species, now
          )
        );
        break;
      }
    }
    g.requestId = requestId;
    return { result: { item }, save };
  });

  if (outcome.result.refused) return outcome.result.refused;
  const reply: GardenReply = { garden: toState(outcome, isPremium) };
  if (command.action === "openChest") {
    // Without a result the answer to an earlier request got lost on its way
    reply.item = outcome.result.item ?? (await getLastItem(userId));
  }
  return reply;
}

async function getLastItem(userId: string): Promise<Supply | undefined> {
  const row = await d1()
    .prepare("SELECT item FROM chests WHERE userId = ? AND openedAt IS NOT NULL ORDER BY openedAt DESC LIMIT 1")
    .bind(userId)
    .first<{ item: Supply }>();
  return row?.item;
}

