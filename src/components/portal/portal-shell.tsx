"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutDashboard,
  Link as LinkIcon,
  Settings,
  Gamepad2,
  LogOut,
  X,
  PanelLeft,
  ChevronDown,
  User,
} from "lucide-react";
import { AppBrandLogo } from "@/components/brand/app-brand-logo";
import { TimeGreeting } from "@/components/portal/time-greeting";
import { AppFooter } from "@/components/portal/app-footer";
import { GlobalSearchDialog } from "@/components/portal/global-search-dialog";
import { NotificationDropdown } from "@/components/portal/notification-dropdown";
import { cn } from "@/lib/utils";

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const PORTAL_SECTIONS: NavSection[] = [
  {
    title: "Overview",
    items: [
      { name: "Welcome Page", href: "/", icon: Home },
      { name: "Dashboard", href: "/portal/dashboard", icon: LayoutDashboard },
      { name: "Roblox Games", href: "/portal/roblox-games", icon: Gamepad2 },
      { name: "Pengaturan Link", href: "/link", icon: LinkIcon },
    ],
  },
  {
    title: "Settings",
    items: [
      {
        name: "Settings Website",
        href: "/portal/settings/website",
        icon: Settings,
      },
      {
        name: "My Profile",
        href: "/portal/settings/profile",
        icon: User,
      },
    ],
  },
];

interface PortalShellProps {
  children: React.ReactNode;
  user?: {
    name?: string | null;
    email?: string | null;
    role?: string | null;
    avatarUrl?: string | null;
  };
}

export function PortalShell({
  children,
  user = { name: "Admin", email: "admin@mizzuna.id", role: "ADMIN" },
}: PortalShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [timeStr, setTimeStr] = useState("");
  const [dateStr, setDateStr] = useState("");
  const tzLabel = "WIB";

  useEffect(() => {
    const dayNamesFull = [
      "Minggu",
      "Senin",
      "Selasa",
      "Rabu",
      "Kamis",
      "Jumat",
      "Sabtu",
    ];
    const monthNamesFull = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];

    const updateClock = () => {
      const now = new Date();
      const tz = "Asia/Jakarta";
      const timeFormatted = now
        .toLocaleTimeString("id-ID", {
          timeZone: tz,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
        .replace(/\./g, ":");

      const localizedDate = new Date(
        now.toLocaleString("en-US", { timeZone: tz }),
      );
      const formattedDate = `${dayNamesFull[localizedDate.getDay()]}, ${localizedDate.getDate()} ${monthNamesFull[localizedDate.getMonth()]} ${localizedDate.getFullYear()}`;

      setTimeStr(timeFormatted);
      setDateStr(formattedDate);
    };

    updateClock();
    const interval = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const displayName = user.name || "Admin";
  const displayEmail = user.email || "";
  const displayRole = (user.role || "ADMIN").replace("_", " ");
  const avatarLetter = displayName[0]?.toUpperCase() || "A";
  const avatarUrl = user.avatarUrl || null;

  const handleSidebarToggle = () => {
    if (window.innerWidth < 1024) {
      setMobileOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    const { confirmLogout } = await import("@/lib/swal");
    const confirmed = await confirmLogout();
    if (!confirmed) return;
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/portal/login";
    }
  };

  const renderSidebarContent = (isCollapsed: boolean, isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      {/* Sidebar Header */}
      <div
        className={cn(
          "h-14 sm:h-16 px-4 border-b border-sidebar-border flex items-center shrink-0",
          isCollapsed ? "justify-center px-2" : "justify-between",
        )}
      >
        <div
          onClick={() => {
            if (isMobileDrawer) setMobileOpen(false);
          }}
        >
          <AppBrandLogo size="md" href="/portal/dashboard" collapsed={isCollapsed} />
        </div>
        {isMobileDrawer && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-sidebar-accent cursor-pointer"
            aria-label="Tutup sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Sidebar Nav */}
      <div
        className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden no-scrollbar",
          isCollapsed ? "px-2 py-3" : "px-3 py-3",
        )}
      >
        {/* Live Digital Clock & Date (same style as mizzuna-billing) */}
        {!isCollapsed && timeStr && (
          <div className="mb-3 px-1">
            <div className="px-3 py-2.5 rounded-2xl border-2 border-dashed border-primary/50 dark:border-primary/60 bg-gradient-to-br from-primary/10 via-primary/5 to-purple-500/10 dark:from-primary/20 dark:via-slate-900/60 dark:to-purple-900/20 shadow-xs hover:border-primary transition-all duration-200 text-center">
              <div className="flex items-center justify-center gap-2 font-mono font-black text-lg tracking-tight text-foreground">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>{timeStr}</span>
                <span className="text-[10px] font-extrabold bg-primary text-primary-foreground px-1.5 py-0.5 rounded-md shadow-xs">
                  {tzLabel}
                </span>
              </div>
              <p className="text-[11px] font-medium text-muted-foreground mt-1 capitalize">
                {dateStr}
              </p>
            </div>
          </div>
        )}

        {PORTAL_SECTIONS.map((section) => (
          <div key={section.title} className={cn(isCollapsed ? "mb-2" : "mb-4")}>
            {!isCollapsed && (
              <span className="block px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 border-l border-border/40">
                {section.title}
              </span>
            )}
            <ul
              className={cn(
                "mt-1 space-y-1",
                isCollapsed && "flex flex-col items-center space-y-1.5 mt-0",
              )}
            >
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(item.href + "/");
                return (
                  <li key={item.name} className={cn(!isCollapsed && "w-full")}>
                    <Link
                      href={item.href}
                      title={item.name}
                      onClick={() => {
                        if (isMobileDrawer) setMobileOpen(false);
                      }}
                      className={cn(
                        "flex items-center gap-3 rounded-xl transition-all duration-150 text-sm font-medium",
                        isCollapsed
                          ? "size-9 p-0 justify-center mx-auto"
                          : "w-full px-3 py-2.5",
                        isActive
                          ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-xs"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {!isCollapsed && <span className="truncate">{item.name}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Sidebar Footer */}
      <div
        className={cn(
          "p-3 border-t border-sidebar-border bg-sidebar-accent/5 shrink-0",
          isCollapsed && "p-2",
        )}
      >
        {!isCollapsed ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-sidebar-accent border border-sidebar-border flex items-center justify-center shrink-0 text-sidebar-foreground font-semibold text-sm overflow-hidden">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  avatarLetter
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-sidebar-foreground truncate">
                  {displayName}
                </p>
                {displayEmail && (
                  <p className="text-[9px] text-muted-foreground truncate">
                    {displayEmail}
                  </p>
                )}
                <span className="inline-block mt-1 text-[8px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded border border-primary/20">
                  {displayRole}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sidebar-foreground/60 hover:text-red-500 hover:bg-red-500/10 dark:hover:bg-red-500/20 transition-all duration-200 shrink-0 cursor-pointer"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-1">
            <div
              className="w-8 h-8 rounded-full bg-sidebar-accent border border-sidebar-border flex items-center justify-center text-sidebar-foreground font-semibold text-xs overflow-hidden"
              title={`${displayName} (${displayRole})`}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                avatarLetter
              )}
            </div>
            <div className="w-6 h-px bg-sidebar-border" />
            <button
              type="button"
              onClick={handleLogout}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sidebar-foreground/60 hover:text-red-500 hover:bg-red-500/10 dark:hover:bg-red-500/20 transition-all duration-200 cursor-pointer"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground w-full overflow-x-clip">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-300 z-20",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        {renderSidebarContent(collapsed, false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] h-[100dvh] shadow-2xl animate-in slide-in-from-left duration-300">
            {renderSidebarContent(false, true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-background text-foreground">
        {/* Sticky Glass Navbar */}
        <header className="flex h-14 sm:h-16 shrink-0 items-center justify-between gap-2 sm:gap-4 border-b border-border bg-card/80 backdrop-blur-md px-3 sm:px-6 z-40 sticky top-0">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 overflow-hidden mr-2">
            <button
              type="button"
              onClick={handleSidebarToggle}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent shrink-0 cursor-pointer transition-colors"
              aria-label="Toggle sidebar"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-border mx-1 sm:mx-2 shrink-0" />
            <div className="font-semibold text-xs tracking-tight text-muted-foreground truncate whitespace-nowrap min-w-0">
              <TimeGreeting name={displayName} />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4 shrink-0">
            {/* Global Search & Notification Bell (same layout as mizzuna-billing) */}
            <div className="flex items-center gap-1 sm:gap-2 border-r border-border pr-2 sm:pr-3 py-1">
              <GlobalSearchDialog />
              <NotificationDropdown />
            </div>

            {/* Profile Dropdown */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-2.5 p-1.5 sm:pr-3 rounded-[16px] hover:bg-accent/50 transition-colors focus:outline-hidden cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center text-primary font-bold text-[13px] overflow-hidden">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    avatarLetter
                  )}
                </div>
                <span className="text-sm font-semibold text-foreground hidden sm:block">
                  {displayName}
                </span>
                <ChevronDown className="w-4 h-4 text-muted-foreground hidden sm:block" />
              </button>

              {profileOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setProfileOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-1.5 w-56 bg-card border border-border rounded-xl shadow-lg p-1.5 z-30">
                    <div className="px-2.5 py-2">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {displayName}
                      </p>
                      {displayEmail && (
                        <p className="text-[10px] text-muted-foreground truncate mb-1.5">
                          {displayEmail}
                        </p>
                      )}
                      <span className="text-[9px] bg-primary/10 text-primary font-bold px-2 py-0.5 rounded border border-primary/20 tracking-wider">
                        {displayRole}
                      </span>
                    </div>
                    <div className="my-1 h-px bg-border" />
                    <Link
                      href="/portal/settings/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span className="font-medium">My Profile</span>
                    </Link>
                    <Link
                      href="/portal/settings/website"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span className="font-medium">Settings Website</span>
                    </Link>
                    <div className="my-1 h-px bg-border" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="font-medium">Logout</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 md:p-8">
          {children}
        </main>

        {/* Rounded Floating Footer */}
        <AppFooter />
      </div>
    </div>
  );
}
