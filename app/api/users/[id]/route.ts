import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ===== DELETE User =====
export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params; // ✅ await the promise
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      return NextResponse.json({ ok: false, error: "Invalid user id" }, { status: 400 });
    }

    const deletedUser = await prisma.user.delete({
      where: { id: userId },
    });

    return NextResponse.json({ ok: true, user: deletedUser });
  } catch (err: any) {
    console.error("Failed to delete user:", err);
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to delete user" },
      { status: 500 }
    );
  }
}

// ===== UPDATE User =====
export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params; // ✅ await the promise
    const userId = parseInt(id, 10);
    const body = await req.json();
    const { username, role, company } = body;

    if (isNaN(userId)) {
      return NextResponse.json({ ok: false, error: "Invalid user id" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!existingUser) {
      return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
    }

    const updateData: any = {};
    if (username !== undefined) updateData.username = username;
    if (role !== undefined) updateData.role = role;
    if (company !== undefined) updateData.company = company;

    if (username && username !== existingUser.username) {
      const usernameExists = await prisma.user.findUnique({ where: { username } });
      if (usernameExists) {
        return NextResponse.json({ ok: false, error: "Username already exists" }, { status: 400 });
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return NextResponse.json({ ok: true, user: updatedUser });
  } catch (err: any) {
    console.error("Failed to update user:", err);
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to update user" },
      { status: 500 }
    );
  }
}
