"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Search,
  Home,
  LayoutDashboard,
  Link as LinkIcon,
  Settings,
  Gamepad2,
  User,
  Compass,
  CornerDownLeft,
  ArrowRight,
  X,
} from "lucide-react";

interface SearchableMenuItem {
  id: string;
  name: string;
  desc: string;
  href: string;
  group: string;
  icon: React.ElementType;
}

const SEARCH_ITEMS: SearchableMenuItem[] = [
  {
    id: "/",
    name: "Welcome Page",
    desc: "Halaman utama publik",
    href: "/",
    group: "Overview",
    icon: Home,
  },
  {
    id: "/portal/dashboard",
    name: "Dashboard",
    desc: "Ringkasan portal admin",
    href: "/portal/dashboard",
    group: "Overview",
    icon: LayoutDashboard,
  },
  {
    id: "/portal/roblox-games",
    name: "Roblox Games",
    desc: "Kelola kartu game Roblox di halaman depan",
    href: "/portal/roblox-games",
    group: "Overview",
    icon: Gamepad2,
  },
  {
    id: "/link",
    name: "Pengaturan Link",
    desc: "Lihat halaman profil linktree publik",
    href: "/link",
    group: "Overview",
    icon: LinkIcon,
  },
  {
    id: "/portal/settings/website",
    name: "Settings Website",
    desc: "Atur profil, sosial media, logo & tombol /link",
    href: "/portal/settings/website",
    group: "Settings",
    icon: Settings,
  },
  {
    id: "/portal/settings/profile",
    name: "My Profile",
    desc: "Ubah nama, foto profil, email & password",
    href: "/portal/settings/profile",
    group: "Settings",
    icon: User,
  },
];

export function GlobalSearchDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  const filteredItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return SEARCH_ITEMS;
    return SEARCH_ITEMS.filter(
      (item) =>
        item.name.toLowerCase().includes(trimmed) ||
        item.desc.toLowerCase().includes(trimmed) ||
        item.group.toLowerCase().includes(trimmed) ||
        item.href.toLowerCase().includes(trimmed),
    );
  }, [query]);

  const groupedResults = useMemo(() => {
    const map = new Map<string, SearchableMenuItem[]>();
    for (const item of filteredItems) {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group)!.push(item);
    }
    return Array.from(map.entries()).map(([title, items]) => ({
      title,
      items,
    }));
  }, [filteredItems]);

  const handleNavigate = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev < filteredItems.length - 1 ? prev + 1 : 0,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev > 0 ? prev - 1 : Math.max(filteredItems.length - 1, 0),
      );
    } else if (e.key === "Enter" && filteredItems[selectedIndex]) {
      e.preventDefault();
      handleNavigate(filteredItems[selectedIndex].href);
    }
  };

  let globalIndexCounter = -1;

  return (
    <>
      {/* Navbar Trigger Button: Clean Icon Button matching mizzuna-billing */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-all cursor-pointer flex items-center justify-center shrink-0"
        title="Pencarian Global (⌘K / Ctrl+K)"
        aria-label="Search"
      >
        <Search className="w-5 h-5" />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-3 sm:px-4">
            <div
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
              onClick={() => setOpen(false)}
            />
            <div className="relative z-10 sm:max-w-xl w-full max-w-[calc(100%-0.5rem)] rounded-2xl border border-border bg-card shadow-2xl flex flex-col max-h-[80vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header & Search Input */}
            <div className="relative p-3.5 sm:p-4 pb-3 border-b border-border/80 bg-muted/30">
              <div className="flex items-center justify-between gap-2 mb-2 px-0.5 pr-8">
                <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 truncate">
                  <Compass className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="truncate">Navigasi &amp; Pencarian Cepat</span>
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground px-2 py-0.5 rounded-md bg-background border border-border shrink-0">
                  <kbd className="font-mono font-bold">⌘K</kbd> /{" "}
                  <kbd className="font-mono font-bold">Ctrl+K</kbd>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute top-3 right-3 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
                aria-label="Tutup pencarian"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative flex items-center">
                <Search className="absolute left-3 w-4 h-4 text-muted-foreground pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Cari menu, halaman, atau pengaturan..."
                  className="w-full h-11 pl-10 pr-9 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-primary/50"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setSelectedIndex(0);
                      inputRef.current?.focus();
                    }}
                    className="absolute right-2.5 p-1 rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label="Hapus kata kunci"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Grouped Results */}
            <div className="flex-1 overflow-y-auto p-2 sm:p-3 space-y-3">
              {groupedResults.map((group) => (
                <div key={group.title} className="space-y-1">
                  <div className="px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">
                    {group.title}
                  </div>
                  {group.items.map((item) => {
                    globalIndexCounter += 1;
                    const itemIndex = globalIndexCounter;
                    const isSelected = itemIndex === selectedIndex;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(itemIndex)}
                        onClick={() => handleNavigate(item.href)}
                        className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-primary/10 text-primary"
                            : "hover:bg-accent text-foreground"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                            isSelected
                              ? "border-primary/20 bg-primary/15 text-primary"
                              : "border-border bg-background text-muted-foreground"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold truncate">
                            {item.name}
                          </span>
                          <span className="block text-[11px] text-muted-foreground truncate">
                            {item.desc}
                          </span>
                        </span>
                        {isSelected ? (
                          <CornerDownLeft className="w-4 h-4 shrink-0 text-primary" />
                        ) : (
                          <ArrowRight className="w-4 h-4 shrink-0 text-muted-foreground/40" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}

              {filteredItems.length === 0 && (
                <div className="py-10 text-center space-y-1">
                  <p className="text-sm font-semibold text-foreground">
                    Tidak ada hasil
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Tidak ada menu yang cocok dengan &ldquo;{query}&rdquo;.
                  </p>
                </div>
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t border-border/80 bg-muted/30 px-4 py-2.5 text-[10px] text-muted-foreground">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono font-bold">
                    ↑↓
                  </kbd>{" "}
                  Navigasi
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono font-bold">
                    ↵
                  </kbd>{" "}
                  Pilih
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono font-bold">
                    Esc
                  </kbd>{" "}
                  Tutup
                </span>
              </div>
            </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
