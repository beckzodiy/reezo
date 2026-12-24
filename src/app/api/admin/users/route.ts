import { NextResponse } from "next/server";
import { listAccounts, withAdmin } from "@/lib/admin";
import { hashPassword } from "@/lib/auth";
import { getUserByUsername, insertUser, User } from "@/lib/db";
import { refuse } from "@/lib/respond";

export const runtime = "edge";

/** All accounts, with the passwords that admins send to their students */
export const GET = () => withAdmin(async (admin) => NextResponse.json({ users: await listAccounts(admin) }));

export const POST = (request: Request) =>
  withAdmin(async (admin) => {
    try {
      const { username, password, name, phone, course, notes, role } = await request.json();
      if (!username || !password || !name) return refuse("Login, parol va ismni to'liq kiriting", 400);
      if (role === "admin" && !admin.isOwner) return refuse("Yangi adminni faqat bosh admin tayinlaydi", 403);

      const cleanUsername = username.trim().toLowerCase();
      if (await getUserByUsername(cleanUsername)) {
        return refuse("Bu login bilan foydalanuvchi allaqachon mavjud", 400);
      }

      const newUser: User = {
        id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        username: cleanUsername,
        passwordHash: hashPassword(password),
        plainPassword: password, // kept for admin convenience to copy & send to students
        name: name.trim(),
        phone: phone?.trim() || "",
        role: role === "admin" ? "admin" : "student",
        status: "active",
        course: course || "General English",
        notes: notes || "",
        createdAt: new Date().toISOString(),
        completedLessons: [],
      };
      await insertUser(newUser);

      return NextResponse.json({
        success: true,
        user: {
          id: newUser.id,
          username: newUser.username,
          plainPassword: newUser.plainPassword,
          name: newUser.name,
          phone: newUser.phone,
          role: newUser.role,
          status: newUser.status,
          course: newUser.course,
          createdAt: newUser.createdAt,
        },
      });
    } catch (error) {
      console.error("Create user error:", error);
      return refuse("Foydalanuvchi yaratishda xatolik yuz berdi", 500);
    }
  });
