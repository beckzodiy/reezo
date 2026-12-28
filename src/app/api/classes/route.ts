import { NextResponse } from "next/server";
import { ClassError, deleteClass, findClass, foundClass, getClassLink, getClassState, joinClass, leaveClass, removeClassmate } from "@/lib/classStore";
import { readBody, refuse, withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The class of the student and the ranking of all classes, and with ?join=<id> the class of a link that was opened */
export const GET = (request: Request) =>
  withUser(async (user) => {
    const id = new URL(request.url).searchParams.get("join");
    return NextResponse.json({ ...(await getClassState(user.id)), ...(id && { linked: await findClass(id) }) });
  });

/**
 * Does what `action` says: "found" a class with this `name`, "join" the one with this `id`, "leave" the own one, "remove" the
 * classmate with this `publicId`, "link" makes the link for classmates, and "delete" removes a whole class, only for admins.
 */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { action, name, id, publicId } = await readBody(request);
    try {
      if (action === "link") {
        const link = await getClassLink(user.id);
        return link ? NextResponse.json({ link }) : refuse("Avval sinf oching yoki sinfga qo'shiling", 409);
      }
      if (action === "found" && typeof name === "string") await foundClass(user, name);
      else if (action === "join" && typeof id === "string") await joinClass(user.id, id);
      else if (action === "leave") await leaveClass(user.id);
      else if (action === "remove" && typeof publicId === "string") await removeClassmate(user.id, publicId);
      else if (action === "delete" && typeof id === "string" && user.role === "admin") await deleteClass(id);
      else return refuse("Noto'g'ri so'rov", 400);
    } catch (error) {
      if (error instanceof ClassError) return refuse(error.message, 409);
      throw error;
    }
    return NextResponse.json(await getClassState(user.id));
  });
