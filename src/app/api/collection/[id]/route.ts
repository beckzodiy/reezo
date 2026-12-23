import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { changeCollectible, ID_PATTERN, toChanges } from "@/lib/collectionStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** Shows, hides or comments something that the student owns. Body: { onProfile?, hidden?, note? } */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  const changes = toChanges((await request.json().catch(() => null)) ?? {});
  if (!changes || !ID_PATTERN.test(params.id)) {
    return NextResponse.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  }
  try {
    const collectible = await changeCollectible(user.id, params.id, changes);
    if (!collectible) return NextResponse.json({ error: "Bunday buyum topilmadi" }, { status: 404 });
    return NextResponse.json({ collectible });
  } catch (error) {
    console.error("Collection error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}
