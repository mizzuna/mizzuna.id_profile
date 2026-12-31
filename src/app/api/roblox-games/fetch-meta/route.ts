import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import {
  checkRateLimit,
  isAdminRole,
  verifySameOrigin,
} from "@/lib/security";
import { fetchRobloxGameMeta } from "@/lib/roblox";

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

  const rl = checkRateLimit(`roblox-meta:${session.userId}`, 20, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Coba lagi sebentar." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const url = typeof body?.url === "string" ? body.url.trim() : "";
    if (!url) {
      return NextResponse.json(
        { error: "Masukkan URL game Roblox terlebih dahulu." },
        { status: 400 },
      );
    }

    const meta = await fetchRobloxGameMeta(url);
    return NextResponse.json(meta);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mengambil data Roblox.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
