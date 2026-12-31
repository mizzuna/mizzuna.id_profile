import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { isAdminRole, isSafeUrl, verifySameOrigin } from "@/lib/security";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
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

  const { id } = await context.params;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
    }

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const gameUrl = typeof body.gameUrl === "string" ? body.gameUrl.trim() : "";
    const developerName =
      typeof body.developerName === "string" ? body.developerName.trim() : "";
    const discordUrl =
      typeof body.discordUrl === "string" && body.discordUrl.trim()
        ? body.discordUrl.trim()
        : null;
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
    const iconUrl =
      typeof body.iconUrl === "string" && body.iconUrl.trim()
        ? body.iconUrl.trim()
        : null;

    if (!title || !gameUrl || !developerName || !imageUrl) {
      return NextResponse.json(
        { error: "Judul, URL game, nama developer, dan gambar wajib diisi." },
        { status: 400 },
      );
    }

    if (
      !isSafeUrl(gameUrl) ||
      !isSafeUrl(imageUrl) ||
      (discordUrl && !isSafeUrl(discordUrl)) ||
      (iconUrl && !isSafeUrl(iconUrl))
    ) {
      return NextResponse.json(
        { error: "Terdapat URL yang tidak valid atau tidak aman." },
        { status: 400 },
      );
    }

    const prisma = getPrisma();
    const updated = await prisma.robloxGame.update({
      where: { id },
      data: {
        title,
        gameUrl,
        placeId: typeof body.placeId === "string" ? body.placeId.trim() || null : null,
        universeId:
          typeof body.universeId === "string" ? body.universeId.trim() || null : null,
        developerName,
        discordUrl,
        imageUrl,
        iconUrl,
        playingCount: Number(body.playingCount || 0),
        visitsCount: Number(body.visitsCount || 0),
        isActive: body.isActive !== false,
        ...(typeof body.order === "number" ? { order: body.order } : {}),
      },
    });

    revalidatePath("/");
    return NextResponse.json({ game: updated });
  } catch (error) {
    console.error("Update Roblox game error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui game Roblox." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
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

  const { id } = await context.params;

  try {
    const prisma = getPrisma();
    await prisma.robloxGame.delete({ where: { id } });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete Roblox game error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus game Roblox." },
      { status: 500 },
    );
  }
}
