import { NextResponse } from "next/server";
import { deleteUser, getUserById, MAIN_ADMIN_ID, updateUser } from "@/lib/db";
import { getCurrentUser, hashPassword } from "@/lib/auth";

export const runtime = "edge";

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "admin") {
    return NextResponse.json({ error: "Ruxsat berilmagan" }, { status: 403 });
  }

  try {
    const { id } = params;
    const { name, phone, course, notes, status, password } = await request.json();

    if (id === MAIN_ADMIN_ID && (password || status === "blocked")) {
      return NextResponse.json(
        { error: "Bosh admin paroli ADMIN_PASSWORD orqali o'zgartiriladi, uni bloklab bo'lmaydi" },
        { status: 400 }
      );
    }

    const newPassword = password && password.trim().length > 0 ? password : undefined;
    await updateUser(id, {
      name,
      phone,
      course,
      notes,
      status,
      plainPassword: newPassword,
      passwordHash: newPassword && hashPassword(newPassword),
    });

    const user = await getUserById(id);
    if (!user) {
      return NextResponse.json(
        { error: "Foydalanuvchi topilmadi" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        plainPassword: user.plainPassword,
        name: user.name,
        phone: user.phone,
        status: user.status,
        course: user.course,
      },
    });
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json(
      { error: "Yangilashda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "admin") {
    return NextResponse.json({ error: "Ruxsat berilmagan" }, { status: 403 });
  }

  try {
    const { id } = params;

    // Prevent deleting the main admin
    if (id === MAIN_ADMIN_ID) {
      return NextResponse.json(
        { error: "Bosh admin hisobini o'chirish mumkin emas" },
        { status: 400 }
      );
    }

    if (!(await deleteUser(id))) {
      return NextResponse.json(
        { error: "Foydalanuvchi topilmadi" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json(
      { error: "O'chirishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
