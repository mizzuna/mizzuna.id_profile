import { getPrisma } from "@/lib/prisma";
import type { RobloxGameItem, RobloxGameMeta } from "@/types/roblox";

/**
 * Extracts a numeric Roblox Place ID from any standard Roblox game URL
 * or plain numeric string. Strict regex prevents SSRF.
 */
export function extractPlaceId(input: string): string | null {
  const trimmed = input.trim();
  if (/^\d{5,20}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (!/(^|\.)roblox\.com$/i.test(parsed.hostname)) {
      return null;
    }
    const match = parsed.pathname.match(/\/games\/(\d{5,20})(?:\/|$)/i);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export async function fetchRobloxGameMeta(
  gameUrlOrId: string,
): Promise<RobloxGameMeta> {
  const placeId = extractPlaceId(gameUrlOrId);
  if (!placeId) {
    throw new Error(
      "URL Roblox tidak valid. Gunakan format https://www.roblox.com/games/PLACE_ID/...",
    );
  }

  const universeRes = await fetch(
    `https://apis.roblox.com/universes/v1/places/${placeId}/universe`,
    { cache: "no-store", signal: AbortSignal.timeout(8000) },
  );
  if (!universeRes.ok) {
    throw new Error("Gagal mengambil universeId dari Roblox.");
  }
  const universeJson = (await universeRes.json()) as { universeId?: number };
  const universeId = universeJson.universeId
    ? String(universeJson.universeId)
    : "";
  if (!universeId) {
    throw new Error("Game Roblox tidak ditemukan.");
  }

  const [gameRes, thumbRes, iconRes] = await Promise.all([
    fetch(`https://games.roblox.com/v1/games?universeIds=${universeId}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    }),
    fetch(
      `https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${universeId}&countPerUniverse=1&defaults=true&size=768x432&format=Png&isCircular=false`,
      { cache: "no-store", signal: AbortSignal.timeout(8000) },
    ),
    fetch(
      `https://thumbnails.roblox.com/v1/games/icons?universeIds=${universeId}&returnPolicy=PlaceHolder&size=512x512&format=Png&isCircular=false`,
      { cache: "no-store", signal: AbortSignal.timeout(8000) },
    ),
  ]);

  if (!gameRes.ok) {
    throw new Error("Gagal mengambil detail game dari Roblox.");
  }

  const gameJson = (await gameRes.json()) as {
    data?: Array<{
      name?: string;
      creator?: { name?: string };
      playing?: number;
      visits?: number;
      canonicalUrlPath?: string;
    }>;
  };
  const game = gameJson.data?.[0];
  if (!game) {
    throw new Error("Data game Roblox tidak tersedia.");
  }

  let thumbnailUrl = "";
  if (thumbRes.ok) {
    const thumbJson = (await thumbRes.json()) as {
      data?: Array<{ thumbnails?: Array<{ imageUrl?: string }> }>;
    };
    thumbnailUrl = thumbJson.data?.[0]?.thumbnails?.[0]?.imageUrl || "";
  }

  let iconUrl: string | null = null;
  if (iconRes.ok) {
    const iconJson = (await iconRes.json()) as {
      data?: Array<{ imageUrl?: string }>;
    };
    iconUrl = iconJson.data?.[0]?.imageUrl || null;
  }

  const imageUrl = thumbnailUrl || iconUrl || "/images/logo-icon.png";
  const canonicalUrl = game.canonicalUrlPath
    ? `https://www.roblox.com${game.canonicalUrlPath}`
    : `https://www.roblox.com/games/${placeId}`;

  return {
    placeId,
    universeId,
    title: game.name || "Untitled Game",
    developerName: game.creator?.name || "Unknown Developer",
    imageUrl,
    iconUrl,
    playingCount: Number(game.playing || 0),
    visitsCount: Number(game.visits || 0),
    canonicalUrl,
  };
}

export async function getRobloxGames(
  activeOnly = false,
): Promise<RobloxGameItem[]> {
  try {
    const prisma = getPrisma();
    const rows = await prisma.robloxGame.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      gameUrl: row.gameUrl,
      placeId: row.placeId,
      universeId: row.universeId,
      developerName: row.developerName,
      discordUrl: row.discordUrl,
      imageUrl: row.imageUrl,
      iconUrl: row.iconUrl,
      playingCount: row.playingCount,
      visitsCount: row.visitsCount,
      isActive: row.isActive,
      order: row.order,
    }));
  } catch (error) {
    console.error("Failed to load Roblox games:", error);
    return [];
  }
}

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}
