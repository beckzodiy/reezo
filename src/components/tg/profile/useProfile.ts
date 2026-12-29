"use client";

import { useCallback, useRef, useState } from "react";
import type { MyProfile } from "@/lib/profile";
import type { Session } from "@/lib/sessions";
import type { OwnUsername } from "@/lib/usernames";
import { supports } from "@/lib/telegramWebApp";
import { toMessage, type Send } from "../useApi";
import type { ProfileActions, Say } from "./context";
import { P } from "./texts";

/** Keeps the own profile and sends every change to the server. `say` tells the student what went wrong. */
export function useProfile(send: Send, say: Say) {
  const [me, setMe] = useState<MyProfile | null>(null);
  const [sessions, setSessions] = useState<Session[] | null>(null);
  const [mine, setMine] = useState<OwnUsername[] | null>(null);
  /** The profile as the server knows it */
  const saved = useRef<MyProfile | null>(null);
  /** Number of the newest change. The answers to older ones are not shown any more */
  const latest = useRef(0);

  const setProfile = useCallback((profile: MyProfile) => {
    saved.current = profile;
    setMe(profile);
  }, []);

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
    usernames: mine,
    loadUsernames: async () => setMine((await send<{ mine: OwnUsername[] }>("/api/usernames")).mine),
    changeUsernames: async (body) => {
      try {
        const changed = (await send<{ mine: OwnUsername[] }>("/api/usernames", "POST", body)).mine;
        const usernames = changed.map((own) => own.name);
        setMine(changed);
        if (saved.current) saved.current = { ...saved.current, usernames };
        setMe((old) => old && { ...old, usernames });
        return true;
      } catch (error) {
        say(toMessage(error), true);
        return false;
      }
    },
  };

  return { me, setProfile, actions };
}
