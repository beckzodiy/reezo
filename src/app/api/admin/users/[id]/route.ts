import { NextResponse } from "next/server";
import { canManage, getAccount, NOT_ALLOWED, withAdmin } from "@/lib/admin";
import { hashPassword } from "@/lib/auth";
import { deleteUser, getUserById, MAIN_ADMIN_ID, updateUser } from "@/lib/db";
import { readBody, refuse } from "@/lib/respond";

export const runtime = "edge";

const NOT_FOUND = "Foydalanuvchi topilmadi";

/** Everything about one account, see AccountDetails */
export const GET = (_request: Request, { params }: { params: { id: string } }) =>
  withAdmin(async (admin) => {
    const target = await getUserById(params.id);
    return target ? NextResponse.json(await getAccount(admin, target)) : refuse(NOT_FOUND, 404);
  });

/** Body: any of name, phone, course, notes, status, password and role */
export const PUT = (request: Request, { params }: { params: { id: string } }) =>
  withAdmin(async (admin) => {
    const { name, phone, course, notes, status, password, role } = await readBody(request);
    const text = (value: unknown) => (typeof value === "string" ? value : undefined);
    const newPassword = text(password)?.trim() ? text(password) : undefined;
    if (status !== undefined && status !== "active" && status !== "blocked") return refuse("Noto'g'ri so'rov", 400);
    if (role !== undefined && role !== "admin" && role !== "teacher" && role !== "student") return refuse("Noto'g'ri so'rov", 400);

    if (params.id === MAIN_ADMIN_ID && (newPassword || status === "blocked")) {
      return refuse("Bosh admin paroli ADMIN_PASSWORD orqali o'zgartiriladi, uni bloklab bo'lmaydi", 400);
    }
    const target = await getUserById(params.id);
    if (!target) return refuse(NOT_FOUND, 404);
    if (role !== undefined && !admin.isOwner) return refuse("Admin va o'qituvchini faqat bosh admin tayinlaydi", 403);
    // Admins can still correct their own name or phone number
    const isHarmless = status === undefined && !newPassword && role === undefined;
    if (!canManage(admin, target) && !(target.id === admin.id && isHarmless)) return refuse(NOT_ALLOWED, 403);

    await updateUser(target.id, {
      name: text(name),
      phone: text(phone),
      course: text(course),
      notes: text(notes),
      status,
      role,
      plainPassword: newPassword,
      passwordHash: newPassword && hashPassword(newPassword),
    });

    const user = (await getUserById(target.id)) ?? target;
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        plainPassword: user.plainPassword,
        name: user.name,
        phone: user.phone,
        role: user.role,
        status: user.status,
        course: user.course,
      },
    });
  });

export const DELETE = (_request: Request, { params }: { params: { id: string } }) =>
  withAdmin(async (admin) => {
    if (params.id === MAIN_ADMIN_ID) return refuse("Bosh admin hisobini o'chirish mumkin emas", 400);
    const target = await getUserById(params.id);
    if (!target) return refuse(NOT_FOUND, 404);
    if (!canManage(admin, target)) return refuse(NOT_ALLOWED, 403);
    await deleteUser(target.id);
    return NextResponse.json({ success: true });
  });
