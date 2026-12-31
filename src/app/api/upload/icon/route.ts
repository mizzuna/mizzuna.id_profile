import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getCurrentSession } from "@/lib/auth";
import {
  checkRateLimit,
  detectImageExtension,
  isAdminRole,
  verifySameOrigin,
} from "@/lib/security";

const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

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

  const rl = checkRateLimit(`upload-icon:${session.userId}`, 20, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak upload. Coba lagi sebentar." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File icon tidak ditemukan." },
        { status: 400 },
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Format file harus PNG, JPG, WEBP, atau GIF." },
        { status: 400 },
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Ukuran icon maksimal 2 MB." },
        { status: 400 },
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const detectedExt = detectImageExtension(bytes);
    if (!detectedExt) {
      return NextResponse.json(
        { error: "Isi file bukan gambar PNG, JPG, WEBP, atau GIF yang valid." },
        { status: 400 },
      );
    }
    const filename = `icon-${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${detectedExt}`;
    const uploadDir = path.join(process.cwd(), "uploads", "icons");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), bytes);

    return NextResponse.json({
      url: `/api/uploads/icons/${filename}`,
      filename,
    });
  } catch (error) {
    console.error("Icon upload error:", error);
    return NextResponse.json(
      { error: "Gagal mengupload icon." },
      { status: 500 },
    );
  }
}
