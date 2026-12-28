import { cookies, headers } from "next/headers";
import { getRequestContext } from "@cloudflare/next-on-pages";
import { MAIN_ADMIN_ID, User } from "./db";
import { fromBase64, hashSha256, hmacSha256, sameBytes, toBase64, toHex } from "./crypto";
import { getSessionUser, saveSession } from "./sessions";

const SALT = "qooduq_secret_salt";
const COOKIE_NAME = "qooduq_auth_token";
const SESSION_SECONDS = 60 * 60 * 24 * 30; // 30 days

export function requireSecret(name: "AUTH_SECRET" | "ADMIN_PASSWORD" | "TELEGRAM_BOT_TOKEN" | "IELTS_BOT_TOKEN"): string {
  const value = getRequestContext().env[name];
  if (!value) throw new Error(`${name} secret is not set`);
  return value;
}

export function hashPassword(password: string): string {
  return hashSha256(password + SALT);
}

export async function checkPassword(user: User, password: string): Promise<boolean> {
  if (user.id === MAIN_ADMIN_ID) {
    // Compare digests, so timing tells nothing about the password
    const key = requireSecret("AUTH_SECRET");
    return sameBytes(
      await hmacSha256(key, password),
      await hmacSha256(key, requireSecret("ADMIN_PASSWORD"))
    );
  }
  return user.passwordHash !== "" && user.passwordHash === hashPassword(password);
}

/** Logs a user in on the device that sent this request. The token works until it expires or its session is ended. */
export async function startSession(user: User, inTelegram: boolean): Promise<string> {
  const agent = headers().get("user-agent") ?? "";
  const session = await saveSession(user.id, agent, inTelegram, SESSION_SECONDS * 1000);
  const payload = JSON.stringify({ session, timestamp: Date.now() });
  const signature = await hmacSha256(requireSecret("AUTH_SECRET"), payload);
  return toBase64(payload) + "." + toHex(signature);
}

async function verifyToken(token: string): Promise<{ session: string } | null> {
  const [payloadB64, signature, ...rest] = token.split(".");
  if (!payloadB64 || !signature || rest.length > 0) return null;
  const secret = requireSecret("AUTH_SECRET");
  try {
    const payload = fromBase64(payloadB64);
    const expected = await hmacSha256(secret, payload);
    if (!sameBytes(new TextEncoder().encode(toHex(expected)), new TextEncoder().encode(signature))) {
      return null;
    }
    const data = JSON.parse(payload);
    const isValid = typeof data.session === "string" && Date.now() - data.timestamp < SESSION_SECONDS * 1000;
    return isValid ? data : null;
  } catch {
    return null;
  }
}

/** Who sent this request, and the id of the session. */
export async function getCurrentSession(): Promise<{ id: string; user: User } | null> {
  // The Telegram Mini App sends a bearer token: cookies are blocked in Telegram Web's iframe
  const authorization = headers().get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  const user = await getSessionUser(payload.session);
  return user?.status === "active" ? { id: payload.session, user } : null;
}

export async function getCurrentUser(): Promise<User | null> {
  return (await getCurrentSession())?.user ?? null;
}

export async function setAuthCookie(token: string) {
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_SECONDS,
    path: "/",
  });
}

export async function removeAuthCookie() {
  cookies().delete(COOKIE_NAME);
}
