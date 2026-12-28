// Certificates for a finished mock exam. The page behind the QR code is public (/ielts/c/…), so the number can't be guessed,
// and the student is told before that everybody who has it sees the name and the bands.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { callBotApi, linkButton, SITE_URL, toChat } from "../botApi";
import { savePicture } from "../cardStore";
import { CARD_HEIGHT, CARD_WIDTH, type SentCard } from "../cards";
import type { User } from "../db";
import type { MockResult } from "../mock";
import { getMockState } from "../mockStore";
import { SKILLS, toCertificateName, VERIFY_PATH, type Certificate, type CertificateBands } from ".";
import { getIeltsLink, hasIeltsBot } from "./bot";

function d1() {
  return getRequestContext().env.DB;
}

type Row = Omit<Certificate, "bands"> & { bands: string };
const FIELDS = "number, attemptId, name, bands, takenAt";
const toCertificate = ({ bands, ...row }: Row): Certificate => ({ ...row, bands: JSON.parse(bands) as CertificateBands });

export async function listCertificates(userId: string): Promise<Certificate[]> {
  const { results } = await d1().prepare(`SELECT ${FIELDS} FROM ielts_certificates WHERE userId = ? ORDER BY takenAt DESC`).bind(userId).all<Row>();
  return results.map(toCertificate);
}

const NUMBER = /^EL-\d{4}-[0-9A-HJKMNP-TV-Z]{8}$/;

/** For everybody who has the number. Null if there is no such certificate */
export async function findCertificate(number: string): Promise<Certificate | null> {
  if (!NUMBER.test(number)) return null;
  const row = await d1().prepare(`SELECT ${FIELDS} FROM ielts_certificates WHERE number = ?`).bind(number).first<Row>();
  return row && toCertificate(row);
}

/** Without letters that look like others */
const LETTERS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const newNumber = (year: number) => `EL-${year}-${Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => LETTERS[byte % LETTERS.length]).join("")}`;

const getBands = ({ listening, reading, writing, speaking, overall }: MockResult): CertificateBands | null =>
  writing && speaking && speaking !== "missed" && overall !== null
    ? { listening: listening.band, reading: reading.band, writing: writing.band, speaking: speaking.band, overall }
    : null;

/** Gives out a certificate. There is one for every exam, and the name on it stays. Returns what to tell the student if it can't be */
export async function giveCertificate(user: User, attemptId: unknown, name: unknown): Promise<Certificate | string> {
  const known = (await listCertificates(user.id)).find((certificate) => certificate.attemptId === attemptId);
  if (known) return known;
  const result = (await getMockState(user)).results.find(({ id }) => id === attemptId);
  const bands = result && !result.isTrial && getBands(result);
  if (!bands) return "Sertifikat uchun to'rtta bo'limni ham topshirish kerak";
  const written = typeof name === "string" ? toCertificateName(name) : null;
  if (!written) return "Ismni harflar bilan yozing";
  await d1()
    .prepare("INSERT OR IGNORE INTO ielts_certificates (number, attemptId, userId, name, bands, takenAt, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(newNumber(new Date(result.startedAt).getUTCFullYear()), result.id, user.id, written, JSON.stringify(bands), result.startedAt, Date.now())
    .run();
  return (await listCertificates(user.id)).find((certificate) => certificate.attemptId === result.id)!;
}

/** Keeps the picture of a certificate for a day, and lets the bot prepare a message with it. Null if it is not from the app */
export async function shareCertificate(user: User, number: unknown, picture: unknown, isForChat: boolean): Promise<SentCard | null> {
  const certificate = (await listCertificates(user.id)).find((one) => one.number === number);
  const saved = certificate && typeof picture === "string" ? await savePicture(user.id, picture) : null;
  if (!certificate || !saved) return null;
  if (!isForChat || !hasIeltsBot()) return { url: saved.url, messageId: null };
  try {
    const message = await callBotApi<{ id: string }>(
      "savePreparedInlineMessage",
      {
        user_id: Number(toChat(user.id)),
        result: {
          type: "photo",
          id: saved.id,
          photo_url: saved.url,
          thumbnail_url: saved.url,
          photo_width: CARD_WIDTH,
          photo_height: CARD_HEIGHT,
          caption: `ELEVEL mock test: ${certificate.bands.overall.toFixed(1)}\nNot an official IELTS result\n${SITE_URL}${VERIFY_PATH}${certificate.number}`,
          reply_markup: linkButton("ELEVEL", (await getIeltsLink(user.id)) ?? SITE_URL),
        },
        allow_user_chats: true,
        allow_group_chats: true,
        allow_channel_chats: true,
      },
      "ielts"
    );
    return { url: saved.url, messageId: message.id };
  } catch (error) {
    console.error("Certificate message error:", error);
    return { url: saved.url, messageId: null };
  }
}
