"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Settings, ChevronLeft, ChevronRight, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const availableThemes = [
  { name: "blue", color: "#1A56DB" },
  { name: "green", color: "#0E9F6E" },
  { name: "red", color: "#DC2626" },
  { name: "pink", color: "#D61F69" },
  { name: "purple", color: "#7E3AF2" },
  { name: "teal", color: "#0694a2" },
  { name: "orange", color: "#ff5a1f" },
  { name: "yellow", color: "#e3a008" },
  { name: "sky", color: "#0EA5E9" },
  { name: "indigo", color: "#6366F1" },
  { name: "lime", color: "#84CC16" },
  { name: "emerald", color: "#10B981" },
  { name: "rose", color: "#E11D48" },
  { name: "slate", color: "#475569" },
  { name: "cyan", color: "#0891B2" },
  { name: "amber", color: "#D97706" },
  { name: "fuchsia", color: "#C026D3" },
  { name: "violet", color: "#7C3AED" },
];

export function FloatingThemeButton() {
  const pathname = usePathname();
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Track custom primary color
  const [activeColor, setActiveColor] = useState(availableThemes[0].color);

  const isCustomerRoute = pathname?.includes("/dashboard/customer");

  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const currentTheme = theme === "system" ? systemTheme : theme;
  const isDark = currentTheme === "dark";

  // Load saved theme color on mount
  useEffect(() => {
    const savedColor = localStorage.getItem("sonet-theme-color") || availableThemes[0].color;
    applyThemeColor(savedColor);
    setActiveColor(savedColor);
    setMounted(true);
  }, []);

  const applyThemeColor = (colorHex: string) => {
    document.documentElement.style.setProperty("--primary", colorHex);
    // Determine a foreground color (white usually looks best for primary buttons in these vibrant themes)
    document.documentElement.style.setProperty("--primary-foreground", "#ffffff");
    // Also apply to sidebar-primary so sidebar uses the same theme color
    document.documentElement.style.setProperty("--sidebar-primary", colorHex);
    document.documentElement.style.setProperty("--sidebar-primary-foreground", "#ffffff");
  };

  const selectThemeColor = (colorHex: string) => {
    setActiveColor(colorHex);
    applyThemeColor(colorHex);
    localStorage.setItem("sonet-theme-color", colorHex);
    setShowDropdown(false);
    startHideTimer();
  };

  const toggleDark = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const startHideTimer = () => {
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    hideTimeoutRef.current = setTimeout(() => {
      if (!isHovered && !showDropdown) {
        setIsVisible(false);
      }
    }, 4000);
  };

  useEffect(() => {
    if (!mounted) return;
    startHideTimer();

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (showDropdown && !target.closest('.theme-switcher-container')) {
        setShowDropdown(false);
        startHideTimer();
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
      document.removeEventListener('click', handleClickOutside);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHovered, showDropdown, mounted]);

  if (!mounted || isCustomerRoute) return null;

  const toggleButton = () => {
    setIsVisible(!isVisible);
    if (!isVisible) {
      startHideTimer();
    } else {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
      setShowDropdown(false);
    }
  };

  const onMouseEnter = () => {
    setIsHovered(true);
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
  };

  const onMouseLeave = () => {
    setIsHovered(false);
    if (!showDropdown) {
      startHideTimer();
    }
  };

  const toggleDropdown = () => {
    const nextState = !showDropdown;
    setShowDropdown(nextState);
    if (!nextState) {
      startHideTimer();
    }
  };

  return (
    <div
      className={`fixed top-24 right-0 z-[2000] transition-transform duration-500 ease-in-out theme-switcher-container pointer-events-none ${isVisible
          ? "translate-x-0 opacity-100"
          : "translate-x-[calc(100%-2.5rem)] opacity-40 hover:opacity-100"
        }`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="relative flex items-center pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl rounded-l-2xl border border-r-0 border-slate-200/80 dark:border-slate-800/80 h-10">
        {/* Pull Tab - Solid Color Flush Left */}
        <button
          onClick={toggleButton}
          className="flex items-center justify-center w-10 h-full rounded-l-[0.95rem] text-white cursor-pointer transition-opacity duration-200 hover:opacity-90 shrink-0"
          style={{ backgroundColor: activeColor }}
          title="Kustomisasi Tema & Warna"
          aria-label="Kustomisasi Tema dan Warna"
        >
          {!isVisible ? (
            <ChevronLeft className="w-5 h-5 animate-pulse" />
          ) : (
            <ChevronRight className="w-5 h-5" />
          )}
        </button>

        {/* Actions Container */}
        <div className="flex items-center px-2 gap-1 h-full">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDark}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Toggle Dark Mode"
            aria-label={isDark ? "Ganti ke Mode Terang" : "Ganti ke Mode Gelap"}
          >
            {isDark ? (
              <Sun className="w-5 h-5 text-yellow-500" />
            ) : (
              <Moon className="w-5 h-5 text-slate-500" />
            )}
          </button>

          {/* Settings Button */}
          <button
            onClick={toggleDropdown}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors cursor-pointer group"
            title="Change Theme Color"
            aria-label="Buka Pilihan Warna Tema"
            aria-expanded={showDropdown}
          >
            <Settings className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
          </button>
        </div>

        {/* Custom Dropdown Menu */}
        {showDropdown && (
          <div className="absolute top-full right-0 mt-2 p-4 w-[280px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800/80 z-[3000] pointer-events-auto">
            <h3 className="mb-3 text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 border-b border-slate-200 dark:border-slate-700/50 pb-2">
              Pilih Warna Tema
            </h3>
            <div className="grid grid-cols-6 gap-3">
              {availableThemes.map((t) => (
                <button
                  key={t.name}
                  onClick={() => selectThemeColor(t.color)}
                  className={`w-8 h-8 rounded-full border-2 transition-transform duration-200 hover:scale-110 focus:outline-hidden cursor-pointer ${activeColor === t.color
                      ? 'border-slate-600 dark:border-white ring-2 ring-offset-2 ring-slate-200 dark:ring-slate-700'
                      : 'border-transparent'
                    }`}
                  style={{ backgroundColor: t.color }}
                  title={t.name}
                  aria-label={`Pilih warna tema ${t.name}`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
