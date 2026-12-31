export type SocialPlatformKey =
  | "discord"
  | "email"
  | "whatsapp"
  | "telegram"
  | "tiktok"
  | "youtube"
  | "instagram";

export interface SocialLinkItem {
  key: SocialPlatformKey;
  label: string;
  url: string;
  isVisible: boolean;
}

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  icon?: string;
  isActive: boolean;
  order: number;
}

export interface WebsiteProfileConfig {
  displayName: string;
  username: string;
  bio: string;
  logoSubtitle: string;
  sectionTitle: string;
  avatarUrl: string;
  theme: "light" | "dark" | "brand";
  socialLinks: SocialLinkItem[];
  links: LinkItem[];
}
