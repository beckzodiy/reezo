"use client";

import { useCallback, useRef, useState } from "react";
import type { MyProfile } from "@/lib/profile";
import type { Session } from "@/lib/sessions";
import { supports } from "@/lib/telegramWebApp";
import type { ProfileActions, Say } from "./context";
import { P } from "./texts";

const toMessage = (error: unknown) => (error instanceof Error ? error.message : P.failed);

/** Keeps the own profile and sends every change to the server. `say` tells the student what went wrong. */
export function useProfile(token: string | null, say: Say) {
  const [me, setMe] = useState<MyProfile | null>(null);
  const [sessions, setSessions] = useState<Session[] | null>(null);
  /** The profile as the server knows it */
  const saved = useRef<MyProfile | null>(null);
  /** Number of the newest change. The answers to older ones are not shown any more */
  const latest = useRef(0);

  const setProfile = useCallback((profile: MyProfile) => {
    saved.current = profile;
    setMe(profile);
  }, []);

  /** Throws with a message for the student. */
  const send = useCallback(
    async <T>(path: string, method = "GET", body?: object): Promise<T> => {
      const isFile = body instanceof Blob;
      const res = await fetch(path, {
        method,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": isFile ? body.type : "application/json" },
        body: isFile ? body : body && JSON.stringify(body),
        cache: "no-store",
      }).catch(() => null);
      const reply = await res?.json().catch(() => null);
      if (!res?.ok || !reply) throw new Error(reply?.error ?? P.failed);
      return reply;
    },
    [token]
  );

  /** Resolves to whether it is saved. Until then the profile already looks as `expected`. */
  const save = async (path: string, method: string, body?: object, expected?: Partial<MyProfile>): Promise<boolean> => {
    const change = ++latest.current;
    if (expected) setMe((old) => old && { ...old, ...expected });
    try {
      saved.current = (await send<{ profile: MyProfile }>(path, method, body)).profile;
      return true;
    } catch (error) {
      say(toMessage(error), true);
      return false;
    } finally {
      if (change === latest.current) setMe(saved.current);
    }
  };

  const actions: ProfileActions = {
    change: (changes) => save("/api/profile", "PATCH", changes, changes),
    setPhoto: (photo) => save("/api/profile/photo", photo ? "PUT" : "DELETE", photo ?? undefined),
    addPhone: async () => {
      const app = supports("6.9");
      if (!app) return say(P.editing.oldTelegram, true);
      const answer = await new Promise<{ response?: string } | null>((resolve) => {
        try {
          app.requestContact((shared, event) => resolve(shared ? event : null));
        } catch {
          resolve(null); // Telegram is asking already
        }
      });
      if (!answer) return; // the student does not want to share it
      if (!answer.response) say(P.editing.noPhone, true);
      else if (await save("/api/profile/phone", "POST", { response: answer.response })) say(P.saved);
    },
    removePhone: async () => {
      if (await save("/api/profile/phone", "DELETE")) say(P.saved);
    },
    sessions,
    loadSessions: async () => setSessions((await send<{ sessions: Session[] }>("/api/sessions")).sessions),
    endOtherSessions: async () => {
      try {
        setSessions((await send<{ sessions: Session[] }>("/api/sessions", "DELETE")).sessions);
        say(P.sessions.ended);
      } catch (error) {
        say(toMessage(error), true);
      }
    },
  };

  return { me, setProfile, load: send as <T>(path: string) => Promise<T>, actions };
}
