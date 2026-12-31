import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { isAdminRole, verifySameOrigin } from "@/lib/security";

export async function PUT(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminRole(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => null);
    const orderedIds = Array.isArray(body?.orderedIds)
      ? body.orderedIds.filter(
          (id: unknown): id is string =>
            typeof id === "string" && id.trim().length > 0,
        )
      : [];

    if (orderedIds.length === 0) {
      return NextResponse.json(
        { error: "Daftar urutan game tidak valid." },
        { status: 400 },
      );
    }

    const prisma = getPrisma();
    await prisma.$transaction(
      orderedIds.map((id: string, idx: number) =>
        prisma.robloxGame.update({
          where: { id },
          data: { order: idx + 1 },
        }),
      ),
    );

    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Reorder Roblox games error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan urutan game Roblox." },
      { status: 500 },
    );
  }
}
