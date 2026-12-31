import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { isAdminRole, isSafeUrl, verifySameOrigin } from "@/lib/security";
import { getRobloxGames } from "@/lib/roblox";

export async function GET() {
  const games = await getRobloxGames(false);
  return NextResponse.json({ games });
}

export async function POST(request: Request) {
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
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const gameUrl = typeof body?.gameUrl === "string" ? body.gameUrl.trim() : "";
    const developerName =
      typeof body?.developerName === "string" ? body.developerName.trim() : "";
    const discordUrl =
      typeof body?.discordUrl === "string" && body.discordUrl.trim()
        ? body.discordUrl.trim()
        : null;
    const imageUrl = typeof body?.imageUrl === "string" ? body.imageUrl.trim() : "";
    const iconUrl =
      typeof body?.iconUrl === "string" && body.iconUrl.trim()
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
    const count = await prisma.robloxGame.count();

    const created = await prisma.robloxGame.create({
      data: {
        title,
        gameUrl,
        placeId: typeof body?.placeId === "string" ? body.placeId.trim() || null : null,
        universeId:
          typeof body?.universeId === "string" ? body.universeId.trim() || null : null,
        developerName,
        discordUrl,
        imageUrl,
        iconUrl,
        playingCount: Number(body?.playingCount || 0),
        visitsCount: Number(body?.visitsCount || 0),
        isActive: body?.isActive !== false,
        order: typeof body?.order === "number" ? body.order : count + 1,
      },
    });

    revalidatePath("/");
    return NextResponse.json({ game: created }, { status: 201 });
  } catch (error) {
    console.error("Create Roblox game error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan game Roblox." },
      { status: 500 },
    );
  }
}
