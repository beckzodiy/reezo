import { NextResponse } from "next/server";
import { canManage, NOT_ALLOWED, withAdmin } from "@/lib/admin";
import { getUserById } from "@/lib/db";
import { changeProfile, removePhoto } from "@/lib/profileStore";
import { refuse } from "@/lib/respond";

export const runtime = "edge";

/** Removes the picture that a student has uploaded, and the bio. Other children see both. */
export const DELETE = (_request: Request, { params }: { params: { id: string } }) =>
  withAdmin(async (admin) => {
    const target = await getUserById(params.id);
    if (!target) return refuse("Foydalanuvchi topilmadi", 404);
    if (!canManage(admin, target) && target.id !== admin.id) return refuse(NOT_ALLOWED, 403);
    await removePhoto(params.id);
    await changeProfile(params.id, { bio: "" });
    return NextResponse.json({ success: true });
  });
