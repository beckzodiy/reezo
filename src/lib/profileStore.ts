import { getRequestContext } from "@cloudflare/next-on-pages";
import { listCollectibles } from "./collectionStore";
import { PHOTO_URL, updateUser } from "./db";
import { getResults } from "./game";
import { getPremiumUntil } from "./payments";
import {
  BIO_LENGTH,
  COLORS,
  DEFAULT_BADGE,
  joinName,
  NAME_LENGTH,
  PATTERNS,
  PHOTO_BYTES,
  PHOTO_SIZE,
  splitName,
  type Color,
  type MyProfile,
  type Pattern,
  type ProfileChanges,
  type PublicProfile,
} from "./profile";
import { isUnlocked, listRewards } from "./rewards";
import { BADGE_GROUPS, EMOJI_GROUPS, type SignGroup } from "./symbols";

function d1() {
  return getRequestContext().env.DB;
}

interface Row {
  id: string;
  publicId: string;
  name: string;
  course: string;
  phone: string | null;
  completedLessons: string | null;
  photoUrl: string | null;
  photoId: string | null;
  // Null for somebody who has not changed anything yet
  bio: string | null;
  badge: string | null;
  emoji: string | null;
  color: Color | null;
  pattern: Pattern | null;
  showPhoto: number | null;
  showAwards: number | null;
  showThings: number | null;
}

const findProfile = (condition: string, value: string) =>
  d1()
    .prepare(
      `SELECT u.id, u.publicId, u.name, u.course, u.phone, u.completedLessons, ${PHOTO_URL} AS photoUrl, ph.id AS photoId,
              p.bio, p.badge, p.emoji, p.color, p.pattern, p.showPhoto, p.showAwards, p.showThings
       FROM users u LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
       WHERE ${condition}`
    )
    .bind(value)
    .first<Row>();

const toLook = ({ badge, emoji, color, pattern }: Row) => ({ badge: badge ?? DEFAULT_BADGE, emoji, color, pattern });

export async function getMyProfile(userId: string): Promise<MyProfile> {
  const row = await findProfile("u.id = ?", userId);
  if (!row) throw new Error("There is no such user");
  return {
    ...toLook(row),
    publicId: row.publicId,
    name: row.name,
    course: row.course,
    phone: row.phone ?? "",
    photoUrl: row.photoUrl,
    hasOwnPhoto: row.photoId !== null,
    bio: row.bio ?? "",
    showPhoto: row.showPhoto !== 0,
    showAwards: row.showAwards !== 0,
    showThings: row.showThings !== 0,
  };
}

/** What everybody may see of a student. What the student does not show never leaves the server. */
export async function getPublicProfile(publicId: string): Promise<PublicProfile | null> {
  const row = await findProfile("u.publicId = ? AND u.role = 'student' AND u.status = 'active'", publicId);
  if (!row) return null;
  const isPremium = (await getPremiumUntil(row.id)) !== null;
  const [things, results] = await Promise.all([
    row.showThings === 0 ? [] : listCollectibles(row.id),
    // Rewards on the profile belong to Premium
    isPremium && row.showAwards !== 0 ? getResults(row.id) : null,
  ]);
  const watched: string[] = JSON.parse(row.completedLessons || "[]");
  return {
    name: row.name.split(" ")[0],
    photoUrl: row.showPhoto === 0 ? null : row.photoUrl,
    bio: row.bio ?? "",
    look: isPremium ? toLook(row) : null,
    awards: results
      ? listRewards({ ...results, lessons: results.lessons + watched.length, isPremium })
          .filter(isUnlocked)
          .map((r) => r.id)
      : [],
    items: things
      .filter((c) => c.onProfile && !c.hidden)
      .map(({ id, item, variant, number, quantity, createdAt }) => ({ id, item, variant, number, quantity, createdAt })),
  };
}

/** The picture and the bio of all users, for the admin panel */
export async function listIntroductions(): Promise<Map<string, Pick<MyProfile, "photoUrl" | "hasOwnPhoto" | "bio">>> {
  const { results } = await d1()
    .prepare(
      `SELECT u.id, ${PHOTO_URL} AS photoUrl, ph.id AS photoId, p.bio
       FROM users u LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id`
    )
    .all<Pick<Row, "id" | "photoUrl" | "photoId" | "bio">>();
  return new Map(results.map((r) => [r.id, { photoUrl: r.photoUrl, hasOwnPhoto: r.photoId !== null, bio: r.bio ?? "" }]));
}

// ─── Changing the profile ───

const ids = (groups: readonly SignGroup[]) => groups.flatMap((group) => group.signs.map(([id]) => id));

/** What can be chosen with Premium. Null stands for nothing. */
const CHOICES: Record<"badge" | "emoji" | "color" | "pattern", readonly unknown[]> = {
  badge: ids(BADGE_GROUPS),
  emoji: [...ids(EMOJI_GROUPS), null],
  color: [...COLORS, null],
  pattern: [...PATTERNS, null],
};
const SWITCHES = ["showPhoto", "showAwards", "showThings"] as const;

/** Only the joiner may stay, because it is part of many emoji. */
const INVISIBLE = new RegExp("(?!\\u200d)[\\p{Cc}\\p{Cf}]", "gu");
const clean = (text: string, length: number) =>
  text
    .replace(/\s+/g, " ")
    .replace(INVISIBLE, "")
    .trim()
    .slice(0, length);

/** Takes only valid values from a request, or returns null. */
export function toProfileChanges(body: Record<string, unknown>): ProfileChanges | null {
  const changes: Record<string, unknown> = {};
  for (const [key, allowed] of Object.entries(CHOICES)) if (allowed.includes(body[key])) changes[key] = body[key];
  for (const key of SWITCHES) if (typeof body[key] === "boolean") changes[key] = body[key];
  if (typeof body.bio === "string") changes.bio = clean(body.bio, BIO_LENGTH);
  if (typeof body.name === "string") {
    const { first, last } = splitName(body.name);
    if (clean(first, NAME_LENGTH)) changes.name = joinName(clean(first, NAME_LENGTH), clean(last, NAME_LENGTH));
  }
  return Object.keys(changes).length > 0 ? changes : null;
}

export const needsPremium = (changes: ProfileChanges) => Object.keys(CHOICES).some((key) => key in changes);

/** Links, usernames and phone numbers: strangers must not find a child through the name or the bio. */
export const hasContact = ({ name = "", bio = "" }: ProfileChanges) =>
  /@\w|:\/\/|www\.|[a-z]\.[a-z]{2,}\/|\.(com|uz|ru|net|org)\b|(\d[\s()+.-]*){9}/i.test(`${name} | ${bio}`);

export async function changeProfile(userId: string, { name, ...changes }: ProfileChanges): Promise<MyProfile> {
  if (name !== undefined) await updateUser(userId, { name });
  // The names of the columns were checked above, they never come from the request
  const columns = Object.keys(changes);
  if (columns.length > 0) {
    await d1()
      .prepare(
        `INSERT INTO profiles (userId, ${columns.join(", ")}) VALUES (?${", ?".repeat(columns.length)})
         ON CONFLICT(userId) DO UPDATE SET ${columns.map((c) => `${c} = excluded.${c}`).join(", ")}`
      )
      .bind(userId, ...Object.values(changes).map((value) => (typeof value === "boolean" ? +value : value)))
      .run();
  }
  return getMyProfile(userId);
}

// ─── Pictures ───

/** Width and height that a JPEG says it has, or null for everything else */
function getJpegSize(bytes: Uint8Array): [number, number] | null {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  const read = (i: number) => (bytes[i] << 8) | bytes[i + 1];
  // Goes from one part of the file to the next, up to the frame, which the picture itself follows
  for (let i = 2; bytes[i] === 0xff && i + 9 < bytes.length; i += 2 + read(i + 2)) {
    if (bytes[i + 1] >= 0xc0 && bytes[i + 1] <= 0xc2) return [read(i + 7), read(i + 5)];
  }
  return null;
}

/** Saves an uploaded picture. Returns false if it is not one that the Mini App has made. */
export async function savePhoto(userId: string, data: ArrayBuffer): Promise<boolean> {
  const size = data.byteLength <= PHOTO_BYTES ? getJpegSize(new Uint8Array(data)) : null;
  if (!size || size.some((side) => side !== PHOTO_SIZE)) return false;
  await d1()
    .prepare(
      `INSERT INTO photos (id, userId, data) VALUES (?, ?, ?)
       ON CONFLICT(userId) DO UPDATE SET id = excluded.id, data = excluded.data`
    )
    .bind(crypto.randomUUID(), userId, data)
    .run();
  return true;
}

export async function removePhoto(userId: string): Promise<void> {
  await d1().prepare("DELETE FROM photos WHERE userId = ?").bind(userId).run();
}

export async function getPhoto(id: string): Promise<Uint8Array<ArrayBuffer> | null> {
  const row = await d1().prepare("SELECT data FROM photos WHERE id = ?").bind(id).first<{ data: number[] }>();
  return row && new Uint8Array(row.data);
}
