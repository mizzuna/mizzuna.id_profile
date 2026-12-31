"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const DEFAULT_SUBTITLE = "DIGITAL & NETWORK SOLUTIONS";
const STORAGE_KEY = "mizzuna-logo-subtitle";

interface AppBrandLogoProps {
  size?: "sm" | "md" | "lg";
  collapsed?: boolean;
  href?: string;
  className?: string;
  subtitle?: string;
  showSubtitle?: boolean;
  suffix?: string;
}

export function AppBrandLogo({
  size = "md",
  collapsed = false,
  href,
  className = "",
  subtitle: customSubtitle,
  showSubtitle = true,
  suffix = ".id",
}: AppBrandLogoProps) {
  const [liveSubtitle, setLiveSubtitle] = useState(
    customSubtitle ?? DEFAULT_SUBTITLE,
  );

  useEffect(() => {
    if (customSubtitle !== undefined) {
      setLiveSubtitle(customSubtitle);
      return;
    }

    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached !== null) {
      setLiveSubtitle(cached);
    }

    let cancelled = false;
    fetch("/api/website")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && typeof data?.logoSubtitle === "string") {
          setLiveSubtitle(data.logoSubtitle);
          localStorage.setItem(STORAGE_KEY, data.logoSubtitle);
        }
      })
      .catch(() => {
        // Keep cached/default subtitle
      });

    const handleBrandUpdate = (e: Event) => {
      const detail = (e as CustomEvent<{ logoSubtitle?: string }>).detail;
      if (typeof detail?.logoSubtitle === "string") {
        setLiveSubtitle(detail.logoSubtitle);
        localStorage.setItem(STORAGE_KEY, detail.logoSubtitle);
      }
    };

    window.addEventListener("mizzuna-brand-updated", handleBrandUpdate);
    return () => {
      cancelled = true;
      window.removeEventListener("mizzuna-brand-updated", handleBrandUpdate);
    };
  }, [customSubtitle]);

  const subtitle = customSubtitle !== undefined ? customSubtitle : liveSubtitle;

  const dimensions = {
    sm: {
      box: "w-8 h-8 rounded-lg",
      ext: "text-[11px] font-black",
      sub: "text-[8px]",
      imgHeight: "h-2.5",
    },
    md: {
      box: "w-9 h-9 rounded-xl",
      ext: "text-xs font-black",
      sub: "text-[9px]",
      imgHeight: "h-3.5",
    },
    lg: {
      box: "w-11 h-11 rounded-2xl",
      ext: "text-sm font-black",
      sub: "text-[9px]",
      imgHeight: "h-4.5",
    },
  }[size];

  if (collapsed) {
    return (
      <div
        className={cn(
          dimensions.box,
          "shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform duration-300",
          className,
        )}
      >
        <img
          src="/images/logo-icon.png"
          alt="mizzuna.id"
          suppressHydrationWarning
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  const content = (
    <div className={cn("flex items-center gap-2.5 group select-none", className)}>
      <div
        className={cn(
          dimensions.box,
          "shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform duration-300",
        )}
      >
        <img
          src="/images/logo-icon.png"
          alt="mizzuna.id"
          suppressHydrationWarning
          className="w-full h-full object-contain"
        />
      </div>

      <div className="flex flex-col justify-center">
        <div className="flex items-center">
          <img
            src="/images/logo-teks-black.png"
            alt="mizzuna"
            suppressHydrationWarning
            className={cn(dimensions.imgHeight, "w-auto object-contain dark:hidden")}
          />
          <img
            src="/images/logo-teks-white.png"
            alt="mizzuna"
            suppressHydrationWarning
            className={cn(dimensions.imgHeight, "w-auto object-contain hidden dark:block")}
          />
          {suffix && (
            <span
              suppressHydrationWarning
              className={cn("text-primary tracking-tight ml-0.5 leading-none", dimensions.ext)}
            >
              {suffix}
            </span>
          )}
        </div>
        {showSubtitle && subtitle && (
          <p
            suppressHydrationWarning
            className={cn(
              dimensions.sub,
              "text-muted-foreground tracking-wider font-bold uppercase mt-0.5 leading-none",
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center focus:outline-hidden">
        {content}
      </Link>
    );
  }

  return content;
}
