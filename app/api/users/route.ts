import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

// ===== GET All Users =====
export async function GET() {
  try {
    const users = await prisma.user.findMany({
      where: { role: { not: "ADMIN" } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ ok: true, users });
  } catch (err: any) {
    console.error("Failed to fetch users:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

// ===== CREATE User =====
export async function POST(req: Request) {
  try {
    const data = await req.json();

    if (!data.username || !data.password || !data.role) {
      return NextResponse.json(
        { ok: false, error: "Username, password, and role are required" },
        { status: 400 }
      );
    }

    // 🔹 تشفير كلمة المرور قبل الحفظ
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const newUser = await prisma.user.create({
      data: {
        username: data.username,
        password: hashedPassword,
        role: data.role,
        company: data.company || null,
        name: data.name || null,
      },
    });

    return NextResponse.json({ ok: true, user: newUser });
  } catch (err: any) {
    console.error("Failed to create user:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to create user" },
      { status: 500 }
    );
  }
}