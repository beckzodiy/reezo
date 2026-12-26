import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { readBody, refuse } from "@/lib/respond";
import { STORY_XP_LIMITS } from "@/lib/story";
import { getStorySettings, isStoryXp, listStories, setStorySettings } from "@/lib/storyStore";

export const runtime = "edge";

const getState = async () => {
  const [settings, stories] = await Promise.all([getStorySettings(), listStories()]);
  return NextResponse.json({ ...settings, stories });
};

/** Who has the daily task with the story, what it brings, and the last stories */
export const GET = () => withAdmin(getState);

/** Body: { isForAll }, { xp } or both */
export const PUT = (request: Request) =>
  withAdmin(async () => {
    const { isForAll, xp } = await readBody(request);
    if (isForAll !== undefined && typeof isForAll !== "boolean") return refuse("Noto'g'ri so'rov", 400);
    if (xp !== undefined && !isStoryXp(xp)) return refuse(`XP ${STORY_XP_LIMITS.min} dan ${STORY_XP_LIMITS.max} gacha bo'ladi`, 400);
    await setStorySettings({ isForAll, xp });
    return getState();
  });
