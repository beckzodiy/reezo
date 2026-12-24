import { NextResponse } from "next/server";
import { canManage, NOT_ALLOWED, withAdmin } from "@/lib/admin";
import { getUserById } from "@/lib/db";
import { refuse } from "@/lib/respond";
import { getNameOwner, getNameSettings, removeUsername } from "@/lib/usernameStore";

export const runtime = "edge";

/** Takes a username out of the shop, or away from the student who has it. */
export const DELETE = (_request: Request, { params }: { params: { name: string } }) =>
  withAdmin(async (admin) => {
    const id = await getNameOwner(params.name);
    if (id === undefined) return refuse("Bunday username yo'q", 404);
    const owner = id && (await getUserById(id));
    if (owner && !canManage(admin, owner) && owner.id !== admin.id) return refuse(NOT_ALLOWED, 403);
    await removeUsername(params.name, id);
    return NextResponse.json(await getNameSettings());
  });
