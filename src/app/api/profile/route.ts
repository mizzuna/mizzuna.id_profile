import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  getCurrentSession,
  signSessionToken,
} from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { isSafeUrl, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ user });
}

export async function PUT(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const hasAvatarField =
      body && typeof body === "object" && "avatarUrl" in body;
    const avatarUrl = hasAvatarField
      ? typeof body.avatarUrl === "string" && body.avatarUrl.trim()
        ? body.avatarUrl.trim()
        : null
      : undefined;

    if (avatarUrl && !isSafeUrl(avatarUrl)) {
      return NextResponse.json(
        { error: "URL foto profil tidak valid." },
        { status: 400 },
      );
    }

    if (!name || !email) {
      return NextResponse.json(
        { error: "Nama dan email wajib diisi." },
        { status: 400 },
      );
    }

    const prisma = getPrisma();

    if (email !== session.email) {
      const existing = await prisma.user.findUnique({
        where: { email },
        select: { id: true },
      });
      if (existing && existing.id !== session.userId) {
        return NextResponse.json(
          { error: "Email sudah digunakan oleh akun lain." },
          { status: 409 },
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: {
        name,
        email,
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
      },
    });

    const { token, maxAge } = await signSessionToken({
      userId: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
    });

    const response = NextResponse.json({
      message: "Profil berhasil diperbarui.",
      user: updated,
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    });

    return response;
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui profil." },
      { status: 500 },
    );
  }
}
