"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Share, MoreVertical } from "lucide-react";
import { SocialPlatformIcon } from "@/components/public/social-icons";
import { LinkButtonIcon } from "@/components/public/link-icon";
import { formatSocialHref } from "@/lib/website-config";
import { toastError, toastSuccess } from "@/lib/swal";
import type { WebsiteProfileConfig } from "@/types/website";

interface LinkProfileViewProps {
  profile: WebsiteProfileConfig;
}

export function LinkProfileView({ profile }: LinkProfileViewProps) {
  const router = useRouter();
  const activeLinks = profile.links
    .filter((item) => item.isActive)
    .sort((a, b) => a.order - b.order);

  const visibleSocials = profile.socialLinks.filter((s) => s.isVisible);

  const handleShareProfile = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: profile.displayName, url });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toastSuccess("Link profil disalin!");
    } catch {
      toastError("Gagal menyalin link.");
    }
  };

  const handleCopyLink = async (
    e: React.MouseEvent,
    url: string,
    title: string,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const absoluteUrl = url.startsWith("http")
      ? url
      : `${window.location.origin}${url.startsWith("/") ? "" : "/"}${url}`;
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      toastSuccess(`Link "${title}" disalin!`);
    } catch {
      toastError("Gagal menyalin link.");
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-200 dark:bg-slate-950 flex justify-center sm:px-4 sm:py-6">
      <div className="relative flex flex-col w-full max-w-[560px] h-screen sm:h-[calc(100vh-3rem)] sm:rounded-[32px] overflow-hidden shadow-2xl border border-white/60 dark:border-white/10 bg-[radial-gradient(ellipse_at_top,_#ffffff_0%,_#f8fafc_48%,_#eef2f6_100%)] dark:bg-[radial-gradient(ellipse_at_top,_#1e293b_0%,_#0f172a_55%,_#020617_100%)]">
        {/* Subtle Theme Accent Glow (neutral, no yellow) */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-80 rounded-full bg-primary/10 dark:bg-primary/15 blur-3xl" />

        {/* Top Floating Buttons */}
        <div className="absolute top-4 inset-x-4 sm:top-5 sm:inset-x-5 z-20 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) {
                router.back();
              } else {
                router.push("/");
              }
            }}
            aria-label="Kembali"
            title="Kembali"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-slate-100 shadow-md border border-slate-200/80 dark:border-white/10 transition hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleShareProfile}
            aria-label="Bagikan profil"
            title="Bagikan"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-slate-100 shadow-md border border-slate-200/80 dark:border-white/10 transition hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Share className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content Area */}
        <main className="relative z-10 flex-1 overflow-y-auto no-scrollbar px-5 pt-16 pb-16 sm:px-7">
          <div className="flex flex-col items-center">
            {/* Avatar */}
            <div className="h-24 w-24 rounded-full bg-white shadow-lg ring-4 ring-slate-200/70 dark:ring-white/10 flex items-center justify-center overflow-hidden p-3">
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="h-full w-full object-contain"
              />
            </div>

            {/* Display Name & Bio */}
            <h1 className="mt-4 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white text-center">
              {profile.displayName}
            </h1>
            {profile.bio && (
              <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300 text-center max-w-sm">
                {profile.bio}
              </p>
            )}

            {/* Visible Social Media Icons Row */}
            {visibleSocials.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
                {visibleSocials.map((social) => {
                  const hasUrl = social.url.trim().length > 0;
                  const href = hasUrl
                    ? formatSocialHref(social.key, social.url)
                    : "#";
                  const isMail = social.key === "email";
                  return (
                    <a
                      key={social.key}
                      href={href}
                      target={hasUrl && !isMail ? "_blank" : undefined}
                      rel={
                        hasUrl && !isMail ? "noopener noreferrer" : undefined
                      }
                      onClick={
                        hasUrl
                          ? undefined
                          : (e) => {
                              e.preventDefault();
                              toastError(`URL ${social.label} belum diatur.`);
                            }
                      }
                      aria-label={social.label}
                      title={social.label}
                      className="text-slate-800 dark:text-slate-100 hover:text-primary hover:scale-110 transition-all"
                    >
                      <SocialPlatformIcon
                        platform={social.key}
                        className="h-6 w-6"
                      />
                    </a>
                  );
                })}
              </div>
            )}

            {/* Section Title */}
            {profile.sectionTitle && (
              <h2 className="mt-8 mb-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-100 text-center">
                {profile.sectionTitle}
              </h2>
            )}

            {/* Long Rectangle Link Cards */}
            <div className="w-full space-y-3 mt-1">
              {activeLinks.map((item) => {
                const isExternal =
                  item.url.startsWith("http://") ||
                  item.url.startsWith("https://");

                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="group relative flex items-center justify-between w-full min-h-[60px] rounded-2xl bg-white dark:bg-slate-900/90 px-3 py-2 shadow-sm border border-slate-200/80 dark:border-white/10 transition-all duration-200 hover:scale-[1.015] hover:shadow-md hover:border-slate-300 dark:hover:border-white/20 active:scale-[0.99]"
                  >
                    <div className="shrink-0">
                      <LinkButtonIcon icon={item.icon} title={item.title} />
                    </div>

                    <span className="flex-1 px-3 text-center text-xs sm:text-sm font-bold tracking-wide text-slate-900 dark:text-white truncate">
                      {item.title}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => handleCopyLink(e, item.url, item.title)}
                      aria-label={`Salin link ${item.title}`}
                      title="Salin link"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </a>
                );
              })}

              {activeLinks.length === 0 && (
                <p className="text-center text-xs text-slate-500 py-8">
                  Belum ada tautan yang ditampilkan.
                </p>
              )}
            </div>
          </div>
        </main>

        {/* Bottom Subtle Fade */}
        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-14 bg-gradient-to-t from-slate-200/80 dark:from-black/50 to-transparent z-10" />
      </div>
    </div>
  );
}
