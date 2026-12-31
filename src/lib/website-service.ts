import { getPrisma } from "@/lib/prisma";
import {
  defaultWebsiteConfig,
  normalizeSocialLinks,
} from "@/lib/website-config";
import type { WebsiteProfileConfig } from "@/types/website";

export async function getWebsiteProfile(): Promise<WebsiteProfileConfig> {
  try {
    const prisma = getPrisma();
    const record = await prisma.websiteProfile.findUnique({
      where: { id: "default" },
      include: {
        links: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (!record) {
      return defaultWebsiteConfig;
    }

    const theme =
      record.theme === "dark" || record.theme === "brand"
        ? record.theme
        : "light";

    return {
      displayName: record.displayName,
      username: record.username,
      bio: record.bio,
      logoSubtitle: record.logoSubtitle,
      sectionTitle: record.sectionTitle,
      avatarUrl: record.avatarUrl,
      theme,
      socialLinks: normalizeSocialLinks(record.socialLinks),
      links: record.links.map((item) => ({
        id: item.id,
        title: item.title,
        url: item.url,
        icon: item.icon ?? "link",
        isActive: item.isActive,
        order: item.order,
      })),
    };
  } catch (error) {
    console.error("Failed to load website profile from DB:", error);
    return defaultWebsiteConfig;
  }
}
