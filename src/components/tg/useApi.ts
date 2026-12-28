import { useCallback } from "react";

export const FAILED = "Server bilan bog'lanib bo'lmadi. Qayta urinib ko'ring.";

/** What went wrong, in words for the student */
export const toMessage = (error: unknown) => (error instanceof Error ? error.message : FAILED);

/** The server does something with the same id only once, however often it is sent. */
export const newRequestId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/** Sends a request to our server. Throws with a message for the student if it does not work. */
export async function request<T>(token: string | null, path: string, method = "GET", body?: object): Promise<T> {
  const isFile = body instanceof Blob;
  const send = () =>
    fetch(path, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        "Content-Type": isFile ? body.type : "application/json",
      },
      body: isFile ? body : body && JSON.stringify(body),
      cache: "no-store",
    });
  // Maybe only the answer got lost, so what can be sent twice is sent again
  const isSafeTwice = body && "requestId" in body;
  const res = await send()
    .catch(() => (isSafeTwice ? send() : null))
    .catch(() => null);
  const reply = await res?.json().catch(() => null);
  if (!res?.ok || !reply) throw new Error(reply?.error ?? FAILED);
  return reply;
}

/** Sends a request as the student who is logged in */
export type Send = <T>(path: string, method?: string, body?: object) => Promise<T>;

export function useApi(token: string | null): Send {
  return useCallback((path, method, body) => request(token, path, method, body), [token]);
}
