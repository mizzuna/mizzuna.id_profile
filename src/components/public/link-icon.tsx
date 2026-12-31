import React from "react";
import {
  Globe,
  Link2,
  Shield,
  MessageCircle,
  Mail,
  ShoppingBag,
  Newspaper,
  Sparkles,
  Phone,
  MapPin,
  Wifi,
  Code,
  Users,
  Heart,
  FileText,
  type LucideIcon,
} from "lucide-react";

export interface PresetLinkIcon {
  key: string;
  label: string;
  icon: LucideIcon;
  colorClass: string;
}

export const PRESET_LINK_ICONS: PresetLinkIcon[] = [
  {
    key: "link",
    label: "Link",
    icon: Link2,
    colorClass:
      "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  },
  {
    key: "globe",
    label: "Website",
    icon: Globe,
    colorClass:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
  },
  {
    key: "whatsapp",
    label: "WhatsApp / CS",
    icon: MessageCircle,
    colorClass:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
  },
  {
    key: "shield",
    label: "Portal / Admin",
    icon: Shield,
    colorClass:
      "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
  },
  {
    key: "shop",
    label: "Shop / Toko",
    icon: ShoppingBag,
    colorClass:
      "bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400",
  },
  {
    key: "news",
    label: "News / Berita",
    icon: Newspaper,
    colorClass:
      "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
  },
  {
    key: "mail",
    label: "Email",
    icon: Mail,
    colorClass:
      "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400",
  },
  {
    key: "promo",
    label: "Promo",
    icon: Sparkles,
    colorClass:
      "bg-cyan-50 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-400",
  },
  {
    key: "phone",
    label: "Telepon",
    icon: Phone,
    colorClass:
      "bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400",
  },
  {
    key: "map",
    label: "Lokasi",
    icon: MapPin,
    colorClass:
      "bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400",
  },
  {
    key: "wifi",
    label: "Internet",
    icon: Wifi,
    colorClass:
      "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
  },
  {
    key: "code",
    label: "Developer",
    icon: Code,
    colorClass:
      "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
  {
    key: "users",
    label: "Komunitas",
    icon: Users,
    colorClass:
      "bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400",
  },
  {
    key: "heart",
    label: "Favorit",
    icon: Heart,
    colorClass:
      "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400",
  },
  {
    key: "doc",
    label: "Dokumen",
    icon: FileText,
    colorClass:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
];

export function isCustomImageIcon(icon?: string): boolean {
  if (!icon) return false;
  const trimmed = icon.trim();
  return (
    trimmed.startsWith("/api/uploads/") ||
    trimmed.startsWith("/images/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  );
}

export function LinkButtonIcon({
  icon,
  title = "",
  size = "md",
}: {
  icon?: string;
  title?: string;
  size?: "sm" | "md";
}) {
  const boxClass = size === "sm" ? "h-8 w-8 rounded-lg" : "h-10 w-10 rounded-xl";
  const iconClass = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  if (isCustomImageIcon(icon)) {
    return (
      <span
        className={`flex ${boxClass} shrink-0 items-center justify-center overflow-hidden bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-white/10 p-1`}
      >
        <img
          src={icon}
          alt={title || "icon"}
          className="h-full w-full object-contain rounded-md"
        />
      </span>
    );
  }

  const normalized = (icon || "").trim().toLowerCase();
  let match = PRESET_LINK_ICONS.find((p) => p.key === normalized);

  if (!match) {
    const fallbackKey = (icon || title).toLowerCase();
    if (fallbackKey.includes("wa") || fallbackKey.includes("whatsapp") || fallbackKey.includes("cs")) {
      match = PRESET_LINK_ICONS.find((p) => p.key === "whatsapp");
    } else if (fallbackKey.includes("portal") || fallbackKey.includes("admin") || fallbackKey.includes("login")) {
      match = PRESET_LINK_ICONS.find((p) => p.key === "shield");
    } else if (fallbackKey.includes("web") || fallbackKey.includes("utama") || fallbackKey.includes("home")) {
      match = PRESET_LINK_ICONS.find((p) => p.key === "globe");
    } else if (fallbackKey.includes("shop") || fallbackKey.includes("store") || fallbackKey.includes("toko")) {
      match = PRESET_LINK_ICONS.find((p) => p.key === "shop");
    } else if (fallbackKey.includes("news") || fallbackKey.includes("berita")) {
      match = PRESET_LINK_ICONS.find((p) => p.key === "news");
    } else if (fallbackKey.includes("mail") || fallbackKey.includes("email")) {
      match = PRESET_LINK_ICONS.find((p) => p.key === "mail");
    }
  }

  const resolved = match || PRESET_LINK_ICONS[0];
  const IconComp = resolved.icon;

  return (
    <span
      className={`flex ${boxClass} shrink-0 items-center justify-center ${resolved.colorClass}`}
    >
      <IconComp className={iconClass} />
    </span>
  );
}
