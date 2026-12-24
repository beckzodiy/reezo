import { NextResponse } from "next/server";
import { getUserByUsername, updateUser } from "@/lib/db";
import { checkPassword, setAuthCookie, startSession } from "@/lib/auth";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Login va parolni kiriting" },
        { status: 400 }
      );
    }

    const user = await getUserByUsername(String(username).trim());

    if (!user || !(await checkPassword(user, String(password)))) {
      return NextResponse.json(
        { error: "Login yoki parol noto'g'ri" },
        { status: 401 }
      );
    }

    if (user.status === "blocked") {
      return NextResponse.json(
        { error: "Sizning hisobingiz bloklangan. Administratorga murojaat qiling." },
        { status: 403 }
      );
    }

    // Update last login
    await updateUser(user.id, { lastLogin: new Date().toISOString() });

    await setAuthCookie(await startSession(user, false));

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        course: user.course,
      },
      redirectTo: user.role === "admin" ? "/admin" : "/dashboard",
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Tizimda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
