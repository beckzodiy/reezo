import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { readBody } from "@/lib/respond";
import { isForAll, listStories, setForAll } from "@/lib/storyStore";

export const runtime = "edge";

const getState = async () => {
  const [forAll, stories] = await Promise.all([isForAll(), listStories()]);
  return NextResponse.json({ isForAll: forAll, stories });
};

/** Who has the daily task with the story, and the last stories */
export const GET = () => withAdmin(getState);

/** Body: { isForAll } */
export const PUT = (request: Request) =>
  withAdmin(async () => {
    await setForAll((await readBody(request)).isForAll === true);
    return getState();
  });
