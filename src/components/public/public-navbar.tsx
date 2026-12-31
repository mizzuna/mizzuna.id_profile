"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Home, Newspaper, User, HeartHandshake } from "lucide-react";
import { AppBrandLogo } from "@/components/brand/app-brand-logo";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home", href: "/", icon: Home },
  { label: "News", href: "/news", icon: Newspaper },
  { label: "Profile", href: "/profile", icon: User },
];

export function PublicNavbar() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isItemActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <>
      <nav
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50 shadow-md py-3"
            : "bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border-b border-slate-200/30 dark:border-slate-800/30 py-4",
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12 sm:h-14">
            {/* Brand Logo */}
            <div className="flex items-center cursor-pointer">
              <AppBrandLogo size="md" href="/" />
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-6 xl:gap-8">
              {navItems.map((item) => {
                const active = isItemActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative py-2 text-sm font-medium transition-colors duration-300 group",
                      active
                        ? "text-slate-900 dark:text-white font-bold"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white",
                    )}
                  >
                    {item.label}
                    <span
                      className={cn(
                        "absolute -bottom-1 left-0 h-[2px] bg-primary transition-all duration-300",
                        active ? "w-full" : "w-0 group-hover:w-full",
                      )}
                    />
                  </Link>
                );
              })}
            </div>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Desktop Support CTA */}
              <Link
                href="/link"
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all hover:-translate-y-0.5"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>Support</span>
              </Link>

              {/* Mobile Support Icon Button (beside hamburger) */}
              <Link
                href="/link"
                aria-label="Support"
                title="Support"
                className="sm:hidden flex items-center justify-center w-10 h-10 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/25 transition-all active:scale-95"
              >
                <HeartHandshake className="w-5 h-5" />
              </Link>

              {/* Mobile Hamburger Menu Toggle */}
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Buka Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Slide-over Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />

          <div className="fixed inset-y-0 left-0 flex flex-col w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-[100dvh] shadow-2xl border-r border-slate-100 dark:border-slate-800 animate-in slide-in-from-left duration-300">
            <div className="h-16 sm:h-20 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800">
              <AppBrandLogo size="sm" href="/" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg cursor-pointer"
                aria-label="Tutup Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
              {navItems.map((item) => {
                const IconComp = item.icon;
                const active = isItemActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3.5 px-4 py-3 rounded-2xl font-bold text-sm transition-all",
                      active
                        ? "text-primary bg-primary/10 dark:bg-primary/20"
                        : "text-slate-600 dark:text-slate-400 hover:text-primary hover:bg-primary/10 dark:hover:bg-primary/20",
                    )}
                  >
                    <IconComp
                      className={cn(
                        "w-4 h-4",
                        active ? "text-primary" : "text-slate-400",
                      )}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <Link
                href="/link"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-primary/25 transition-all"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>Support</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
