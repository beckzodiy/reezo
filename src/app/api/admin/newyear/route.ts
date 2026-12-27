import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { isNewYear, setNewYear } from "@/lib/newYearStore";
import { readBody, refuse } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** Whether everybody has snow and lights in the Mini App */
export const GET = () => withAdmin(async () => NextResponse.json({ isOn: await isNewYear() }));

/** Body: { isOn } */
export const PUT = (request: Request) =>
  withAdmin(async () => {
    const { isOn } = await readBody(request);
    if (typeof isOn !== "boolean") return refuse("Noto'g'ri so'rov", 400);
    await setNewYear(isOn);
    return NextResponse.json({ isOn });
  });
