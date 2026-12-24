import { NextResponse } from "next/server";
import { getCurrentUser } from "./auth";
import type { User } from "./db";

export const refuse = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Answers a request of somebody who is logged in. */
export async function withUser(answer: (user: User) => Promise<Response>): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return refuse("Avval tizimga kiring", 401);
  try {
    return await answer(user);
  } catch (error) {
    console.error("Request error:", error);
    return refuse("Tizimda xatolik yuz berdi", 500);
  }
}

/** The JSON object of a request, or an empty one if there is none */
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
}

/** The Mini App gives every purchase an id, so that sending it twice does not buy twice. */
export const isRequestId = (id: unknown): id is string => typeof id === "string" && /^[\w-]{8,64}$/.test(id);
