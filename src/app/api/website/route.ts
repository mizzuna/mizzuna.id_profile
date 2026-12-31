import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { isAdminRole, isSafeUrl, verifySameOrigin } from "@/lib/security";
import { normalizeSocialLinks } from "@/lib/website-config";
import { getWebsiteProfile } from "@/lib/website-service";
import type { LinkItem } from "@/types/website";
import type { Prisma } from "@/generated/prisma/client";

export async function GET() {
  const profile = await getWebsiteProfile();
  return NextResponse.json(profile);
}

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
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Payload tidak valid." },
        { status: 400 },
      );
    }

    const displayName =
      typeof body.displayName === "string" && body.displayName.trim()
        ? body.displayName.trim()
        : "Mizzuna";
    const username =
      typeof body.username === "string" ? body.username.trim() : "@mizzuna.id";
    const bio = typeof body.bio === "string" ? body.bio.trim() : "";
    const logoSubtitle =
      typeof body.logoSubtitle === "string"
        ? body.logoSubtitle.trim()
        : "DIGITAL & NETWORK SOLUTIONS";
    const sectionTitle =
      typeof body.sectionTitle === "string"
        ? body.sectionTitle.trim()
        : "Tautan Resmi";
    const avatarUrl =
      typeof body.avatarUrl === "string" && body.avatarUrl.trim()
        ? body.avatarUrl.trim()
        : "/images/logo-icon.png";
    if (!isSafeUrl(avatarUrl)) {
      return NextResponse.json(
        { error: "Avatar URL tidak valid atau tidak aman." },
        { status: 400 },
      );
    }
    const theme =
      body.theme === "dark" || body.theme === "brand" ? body.theme : "light";

    const socialLinks = normalizeSocialLinks(body.socialLinks);
    if (socialLinks.some((s) => s.url && !isSafeUrl(s.url))) {
      return NextResponse.json(
        { error: "Terdapat URL sosial media yang tidak valid." },
        { status: 400 },
      );
    }
    const rawLinks = Array.isArray(body.links) ? body.links : [];
    const normalizedLinks: Omit<LinkItem, "id">[] = rawLinks
      .filter(
        (item: unknown): item is Record<string, unknown> =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as Record<string, unknown>).title === "string" &&
          typeof (item as Record<string, unknown>).url === "string" &&
          String((item as Record<string, unknown>).title).trim().length > 0 &&
          String((item as Record<string, unknown>).url).trim().length > 0,
      )
      .map((item: Record<string, unknown>, idx: number) => ({
        title: String(item.title).trim(),
        url: String(item.url).trim(),
        icon:
          typeof item.icon === "string" && item.icon.trim()
            ? item.icon.trim()
            : "link",
        isActive: item.isActive !== false,
        order: idx + 1,
      }));
    if (normalizedLinks.some((l) => !isSafeUrl(l.url))) {
      return NextResponse.json(
        { error: "Terdapat URL tombol link yang tidak valid atau tidak aman." },
        { status: 400 },
      );
    }

    const prisma = getPrisma();

    await prisma.$transaction(async (tx) => {
      await tx.websiteProfile.upsert({
        where: { id: "default" },
        update: {
          displayName,
          username,
          bio,
          logoSubtitle,
          sectionTitle,
          avatarUrl,
          theme,
          socialLinks: socialLinks as unknown as Prisma.InputJsonValue,
        },
        create: {
          id: "default",
          displayName,
          username,
          bio,
          logoSubtitle,
          sectionTitle,
          avatarUrl,
          theme,
          socialLinks: socialLinks as unknown as Prisma.InputJsonValue,
        },
      });

      await tx.profileLink.deleteMany({
        where: { profileId: "default" },
      });

      if (normalizedLinks.length > 0) {
        await tx.profileLink.createMany({
          data: normalizedLinks.map((link) => ({
            profileId: "default",
            title: link.title,
            url: link.url,
            icon: link.icon,
            isActive: link.isActive,
            order: link.order,
          })),
        });
      }
    });

    revalidatePath("/link");
    const updated = await getWebsiteProfile();
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update website profile:", error);
    const detail =
      process.env.NODE_ENV !== "production" && error instanceof Error
        ? ` (${error.message})`
        : "";
    return NextResponse.json(
      { error: `Gagal menyimpan pengaturan website.${detail}` },
      { status: 500 },
    );
  }
}
