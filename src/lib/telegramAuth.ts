import { getBotToken, toUserId, type BotName } from "./botApi";
import { insertOrTouchUser, User } from "./db";
import { fromBase64Url, hmacSha256, sameBytes, toHex } from "./crypto";
import { NO_NAME } from "./profile";

export interface TelegramProfile {
  id: number;
  name: string;
  username?: string;
  photoUrl?: string;
  /** What stood behind "startapp=" in the link that has opened the Mini App */
  startParam?: string;
  /** The bot that has opened the Mini App may write to the student */
  canWrite?: boolean;
}

const MAX_DATA_AGE = 60 * 60 * 24; // seconds
const ISSUER = "https://oauth.telegram.org";

/** The Client ID of Telegram Login is the bot's id: the part of its token before the colon. */
export function getBotId(): string {
  return getBotToken("qooduq").split(":")[0];
}

/**
 * Reads data that Telegram gave to the Mini App. Returns null if Telegram has not signed it, or long ago.
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
async function readSignedData(data: string, bot: BotName = "qooduq"): Promise<URLSearchParams | null> {
  const params = new URLSearchParams(data);
  const hash = params.get("hash");
  params.delete("hash");
  if (!hash) return null;

  const checkString = Array.from(params, ([key, value]) => `${key}=${value}`).sort().join("\n");
  const key = await hmacSha256("WebAppData", getBotToken(bot));
  const expected = toHex(await hmacSha256(key, checkString));
  const encoder = new TextEncoder();
  if (!sameBytes(encoder.encode(expected), encoder.encode(hash))) return null;

  const age = Date.now() / 1000 - Number(params.get("auth_date"));
  return age < MAX_DATA_AGE ? params : null;
}

export async function verifyInitData(initData: string, bot?: BotName): Promise<TelegramProfile | null> {
  const params = await readSignedData(initData, bot);
  const user = JSON.parse(params?.get("user") || "null");
  if (!Number.isSafeInteger(user?.id)) return null;
  return {
    id: user.id,
    name: [user.first_name, user.last_name].filter(Boolean).join(" "),
    username: user.username,
    photoUrl: user.photo_url,
    startParam: params?.get("start_param") ?? undefined,
    canWrite: user.allows_write_to_pm === true,
  };
}

/** The phone number that a student has shared in Telegram, or null if it belongs to somebody else. */
export async function verifyContact(userId: string, response: string): Promise<string | null> {
  const params = await readSignedData(response);
  const contact = JSON.parse(params?.get("contact") || "null");
  const digits = String(contact?.phone_number ?? "").replace(/\D/g, "");
  return digits && toUserId(contact.user_id) === userId ? `+${digits}` : null;
}

/** https://core.telegram.org/bots/telegram-login#validating-id-tokens */
export async function verifyIdToken(idToken: string): Promise<TelegramProfile | null> {
  const [header, payload, signature] = idToken.split(".");
  if (!header || !payload || !signature) return null;

  let kid: string;
  let claims: Record<string, unknown>;
  let signatureBytes: Uint8Array<ArrayBuffer>;
  try {
    const decode = (part: string) => JSON.parse(new TextDecoder().decode(fromBase64Url(part)));
    const { alg, kid: keyId } = decode(header);
    if (alg !== "RS256") return null; // Telegram's default
    kid = keyId;
    claims = decode(payload);
    signatureBytes = fromBase64Url(signature);
  } catch {
    return null;
  }

  const res = await fetch(`${ISSUER}/.well-known/jwks.json`);
  if (!res.ok) throw new Error(`Telegram keys request failed: ${res.status}`);
  const { keys } = (await res.json()) as { keys: (JsonWebKey & { kid: string })[] };
  const jwk = keys.find((k) => k.kid === kid && k.kty === "RSA");
  if (!jwk) return null;

  const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
  const key = await crypto.subtle.importKey(
    "jwk",
    { kty: jwk.kty, n: jwk.n, e: jwk.e },
    algorithm,
    false,
    ["verify"]
  );
  const signed = new TextEncoder().encode(`${header}.${payload}`);
  if (!(await crypto.subtle.verify(algorithm, key, signatureBytes, signed))) return null;

  if (claims.iss !== ISSUER || String(claims.aud) !== getBotId()) return null;
  if (!(Number(claims.exp) > Date.now() / 1000)) return null;

  // `id` is the same Telegram user id as in the Mini App, so both logins share one account
  const id = Number(claims.id);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  return {
    id,
    name: String(claims.name || ""),
    username: claims.preferred_username ? String(claims.preferred_username) : undefined,
    photoUrl: claims.picture ? String(claims.picture) : undefined,
  };
}

/** Finds the account of a verified Telegram user, creating it on the first visit. Both apps have the same accounts. */
export function loginTelegramUser(profile: TelegramProfile, bot: BotName = "qooduq"): Promise<User> {
  const now = new Date().toISOString();
  return insertOrTouchUser({
    id: toUserId(profile.id),
    username: `tg_${profile.id}`,
    passwordHash: "",
    name: profile.name || NO_NAME,
    role: "student",
    status: "active",
    course: bot === "ielts" ? "IELTS" : "General English",
    notes: profile.username ? `Telegram: @${profile.username}` : "Telegram",
    createdAt: now,
    lastLogin: now,
    completedLessons: [],
    photoUrl: profile.photoUrl?.startsWith("https://") ? profile.photoUrl : null,
    telegram: profile.username ?? null,
    onlyIelts: bot === "ielts" ? 1 : 0,
  });
}
