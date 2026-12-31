import type {
  SocialLinkItem,
  SocialPlatformKey,
  WebsiteProfileConfig,
} from "@/types/website";

export const SOCIAL_PLATFORM_META: {
  key: SocialPlatformKey;
  label: string;
  placeholder: string;
}[] = [
  { key: "discord", label: "Discord", placeholder: "https://discord.gg/..." },
  { key: "email", label: "Email", placeholder: "info@mizzuna.id atau mailto:..." },
  { key: "whatsapp", label: "WhatsApp", placeholder: "6281234567890 atau https://wa.me/..." },
  { key: "telegram", label: "Telegram", placeholder: "https://t.me/username" },
  { key: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@username" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@channel" },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/username" },
];

export const defaultSocialLinks: SocialLinkItem[] = SOCIAL_PLATFORM_META.map(
  (item) => ({
    key: item.key,
    label: item.label,
    url: "",
    isVisible: false,
  }),
);

export const defaultWebsiteConfig: WebsiteProfileConfig = {
  displayName: "Mizzuna",
  username: "@mizzuna.id",
  bio: "Solusi internet dan layanan digital.",
  logoSubtitle: "DIGITAL & NETWORK SOLUTIONS",
  sectionTitle: "Tautan Resmi Mizzuna",
  avatarUrl: "/images/logo-icon.png",
  theme: "light",
  socialLinks: defaultSocialLinks,
  links: [
    {
      id: "1",
      title: "Website Utama",
      url: "/",
      icon: "globe",
      isActive: true,
      order: 1,
    },
    {
      id: "2",
      title: "Portal Admin",
      url: "/portal/login",
      icon: "shield",
      isActive: true,
      order: 2,
    },
  ],
};

export function normalizeSocialLinks(input: unknown): SocialLinkItem[] {
  const arr = Array.isArray(input) ? input : [];
  const byKey = new Map<string, Partial<SocialLinkItem>>();
  for (const raw of arr) {
    if (raw && typeof raw === "object" && "key" in raw) {
      const k = String((raw as { key: unknown }).key);
      byKey.set(k, raw as Partial<SocialLinkItem>);
    }
  }

  return SOCIAL_PLATFORM_META.map((meta) => {
    const existing = byKey.get(meta.key);
    return {
      key: meta.key,
      label: meta.label,
      url: typeof existing?.url === "string" ? existing.url.trim() : "",
      isVisible: Boolean(existing?.isVisible),
    };
  });
}

export function formatSocialHref(
  key: SocialPlatformKey,
  rawUrl: string,
): string {
  const clean = rawUrl.trim();
  if (!clean) return "#";

  if (key === "email") {
    if (clean.toLowerCase().startsWith("mailto:")) return clean;
    return `mailto:${clean}`;
  }

  if (clean.startsWith("http://") || clean.startsWith("https://")) {
    return clean;
  }

  if (key === "whatsapp") {
    const digits = clean.replace(/\D/g, "");
    return digits ? `https://wa.me/${digits}` : `https://${clean}`;
  }

  const handle = clean.startsWith("@") ? clean.slice(1) : clean;
  switch (key) {
    case "discord":
      return `https://discord.gg/${handle}`;
    case "telegram":
      return `https://t.me/${handle}`;
    case "tiktok":
      return `https://tiktok.com/@${handle}`;
    case "youtube":
      return `https://youtube.com/@${handle}`;
    case "instagram":
      return `https://instagram.com/${handle}`;
    default:
      return `https://${clean}`;
  }
}
