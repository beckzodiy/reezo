import { useCallback, useEffect, useRef, useState } from "react";
import { BEAT_MS, MOST_AWAY_MS, type MockAttempt, type MockPulse } from "@/lib/mock";
import { getWebApp, supports } from "@/lib/telegramWebApp";
import { newRequestId, type Send } from "../useApi";

/** This page. When the app is closed and opened again, it is another one */
export const PAGE_ID = newRequestId();

const RETRY_MS = 5_000;
const PATIENCE_MS = 12_000;
/** An answer that took longer than this says nothing about the clock of the server */
const QUICK_MS = 2_000;

const isPhone = () => ["ios", "android"].includes(getWebApp()?.platform ?? "");

/** Another app, another tab, a locked phone, or Telegram with the Mini App put aside. On a computer also another window */
const isAway = () => document.hidden || supports("8.0")?.isActive === false || (!isPhone() && !document.hasFocus());

/**
 * Keeps the exam in touch with the server: sends what was written, follows its clock, and watches whether the student is
 * there. `end` gets a state as soon as the exam is not running any more.
 */
export function useSession({
  send,
  attempt,
  now: serverNow,
  getWork,
  onPulse,
}: {
  send: Send;
  attempt: MockAttempt;
  /** The time of the server when the exam was loaded */
  now: number;
  /** What has to be saved */
  getWork: () => object;
  onPulse: (pulse: MockPulse) => void;
}) {
  const offset = useRef<number | null>(null);
  offset.current ??= serverNow - Date.now();
  const now = useCallback(() => Date.now() + offset.current!, []);
  const [isOffline, setOffline] = useState(false);
  const away = useRef(attempt.awayMs);
  /** Shown until the student has seen it: how much longer all absences together may be */
  const [warning, setWarning] = useState<number | null>(null);
  const latest = useRef({ getWork, onPulse });
  useEffect(() => {
    latest.current = { getWork, onPulse };
  });

  const isOver = useRef(false);
  const pulse = useCallback(
    async (extra: { skip?: number; leaves?: boolean } = {}): Promise<boolean> => {
      if (isOver.current) return true;
      const sentAt = Date.now();
      const late = new Promise<never>((_, reject) => setTimeout(reject, PATIENCE_MS));
      try {
        const body = { action: "beat", pageId: PAGE_ID, awayMs: away.current, ...latest.current.getWork(), ...extra };
        const reply = await Promise.race([send<MockPulse>(`/api/mock/${attempt.id}`, "POST", body), late]);
        if (isOver.current) return true;
        if (Date.now() - sentAt < QUICK_MS) offset.current = reply.now - (sentAt + Date.now()) / 2;
        setOffline(false);
        if (reply.status !== "running" && reply.status !== "speaking") isOver.current = true;
        latest.current.onPulse(reply);
        return true;
      } catch {
        setOffline(true);
        return false;
      }
    },
    [send, attempt.id]
  );

  useEffect(() => {
    const timer = setInterval(() => void pulse(), isOffline ? RETRY_MS : BEAT_MS);
    return () => clearInterval(timer);
  }, [pulse, isOffline]);

  // Whether the student is there
  useEffect(() => {
    let since: number | null = null;
    const look = () => {
      if (isAway()) {
        if (since !== null) return;
        since = Date.now();
        void pulse(); // so that the server knows when it was
      } else if (since !== null) {
        const gone = Date.now() - since;
        since = null;
        if (gone < 1000) return; // only a glance, for example when Telegram asks for something
        away.current += gone;
        const left = MOST_AWAY_MS - away.current;
        void pulse(left < 0 ? { leaves: true } : {});
        setWarning(Math.max(0, Math.floor(left / 1000)));
      }
    };
    // Telegram's own events do not come on every version, so it is looked at from time to time as well
    const timer = setInterval(look, 1000);
    document.addEventListener("visibilitychange", look);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", look);
    };
  }, [pulse]);

  // Nothing closes by accident, and the screen stays on
  useEffect(() => {
    supports("6.2")?.enableClosingConfirmation();
    supports("8.0")?.lockOrientation();
    let release = () => {};
    const stayAwake = async () => {
      release();
      release = await keepScreenOn();
    };
    const onVisible = () => !document.hidden && void stayAwake();
    void stayAwake();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      release();
      supports("6.2")?.disableClosingConfirmation();
      supports("8.0")?.unlockOrientation();
    };
  }, []);

  return { now, pulse, isOffline, warning, closeWarning: () => setWarning(null) };
}

type Lock = { release: () => Promise<void> };

/** Returns what lets the screen go off again */
export async function keepScreenOn(): Promise<() => void> {
  const lock = await requestLock();
  return () => void lock?.release().catch(() => {});
}

async function requestLock(): Promise<Lock | null> {
  const { wakeLock } = navigator as { wakeLock?: { request: (type: "screen") => Promise<Lock> } };
  return (await wakeLock?.request("screen").catch(() => null)) ?? null;
}

/** Whether this phone lets an app keep the screen on */
export async function canKeepScreenOn(): Promise<boolean> {
  const lock = await requestLock();
  void lock?.release().catch(() => {});
  return lock !== null;
}
