"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Gamepad2, Play, Users } from "lucide-react";
import { SocialPlatformIcon } from "@/components/public/social-icons";
import { formatCompactNumber } from "@/lib/format-number";
import type { RobloxGameItem } from "@/types/roblox";

interface RobloxShowcaseProps {
  games: RobloxGameItem[];
}

export function RobloxShowcase({ games }: RobloxShowcaseProps) {
  const total = games.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const dragStartX = useRef<number | null>(null);
  const wheelLockRef = useRef(false);

  const getPlaceId = (game: RobloxGameItem): string | null => {
    if (game.placeId && /^\d+$/.test(game.placeId)) return game.placeId;
    const match = game.gameUrl.match(/\/games\/(\d{5,20})(?:\/|$)/i);
    return match ? match[1] : null;
  };

  const handlePlayNow = (
    e: React.MouseEvent<HTMLAnchorElement>,
    game: RobloxGameItem,
    isActive: boolean,
    index: number,
  ) => {
    if (!isActive) {
      e.preventDefault();
      setActiveIndex(index);
      return;
    }

    e.stopPropagation();
    const placeId = getPlaceId(game);
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isMobile && placeId) {
      e.preventDefault();
      const deepLink = `roblox://experiences/start?placeId=${placeId}`;
      let didHide = false;
      const onVisibilityChange = () => {
        if (document.hidden) didHide = true;
      };
      document.addEventListener("visibilitychange", onVisibilityChange, {
        once: true,
      });

      window.location.href = deepLink;

      window.setTimeout(() => {
        document.removeEventListener("visibilitychange", onVisibilityChange);
        if (!didHide && !document.hidden) {
          window.location.href = game.gameUrl;
        }
      }, 1400);
    }
  };

  const wrapIndex = (idx: number) => {
    if (total === 0) return 0;
    return ((idx % total) + total) % total;
  };

  const getCircularOffset = (index: number) => {
    let diff = index - activeIndex;
    if (total > 2) {
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
    }
    return diff;
  };

  const prev = () => setActiveIndex((i) => wrapIndex(i - 1));
  const next = () => setActiveIndex((i) => wrapIndex(i + 1));

  useEffect(() => {
    if (total <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft")
        setActiveIndex((i) => ((i - 1) % total + total) % total);
      if (e.key === "ArrowRight") setActiveIndex((i) => (i + 1) % total);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [total]);

  if (total === 0) {
    return null;
  }

  const handleWheel = (e: React.WheelEvent) => {
    if (total <= 1) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 18 || wheelLockRef.current) return;

    wheelLockRef.current = true;
    if (delta > 0) next();
    else prev();

    window.setTimeout(() => {
      wheelLockRef.current = false;
    }, 260);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null || total <= 1) return;
    const diff = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(diff) > 45) {
      if (diff < 0) next();
      else prev();
    }
  };

  const activeGame = games[activeIndex] || games[0];

  return (
    <section
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="relative w-full overflow-hidden py-10 sm:py-14 lg:py-16 select-none"
    >
      {/* Dynamic Blurred Background (PS5 / Xbox style) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={activeGame.imageUrl}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover scale-125 opacity-15 dark:opacity-25 blur-3xl transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/40 to-background" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-[340px] w-[70%] max-w-4xl rounded-full bg-primary/15 dark:bg-primary/20 blur-[120px]" />
        </div>
      </div>

      {/* 3D Cover-Flow Stage */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-primary">
            <Gamepad2 className="h-3.5 w-3.5" />
            <span>Roblox Games</span>
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground leading-[1.1]">
            Jelajahi Dunia{" "}
            <span className="text-primary">Roblox</span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground font-medium">
            Pilih map favoritmu, ngobrol bareng komunitas, dan langsung main sekarang.
          </p>
        </div>

        <div className="relative h-[430px] sm:h-[460px] lg:h-[490px] w-full flex items-center justify-center">
          {/* Left Arrow */}
          {total > 1 && (
            <button
              type="button"
              onClick={prev}
              aria-label="Game sebelumnya"
              className="hidden sm:flex absolute left-2 lg:left-6 z-40 h-12 w-12 items-center justify-center rounded-full bg-white/85 dark:bg-slate-900/80 backdrop-blur-md border border-border text-foreground shadow-lg hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          {/* Right Arrow */}
          {total > 1 && (
            <button
              type="button"
              onClick={next}
              aria-label="Game berikutnya"
              className="hidden sm:flex absolute right-2 lg:right-6 z-40 h-12 w-12 items-center justify-center rounded-full bg-white/85 dark:bg-slate-900/80 backdrop-blur-md border border-border text-foreground shadow-lg hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}

          {/* Cards Track */}
          {games.map((game, index) => {
            const offset = getCircularOffset(index);
            const absOffset = Math.abs(offset);
            const isActive = offset === 0;
            const isVisible = absOffset <= 3;

            const translateX =
              total === 2
                ? index === 0
                  ? -170
                  : 170
                : offset === 0
                  ? 0
                  : Math.sign(offset) * (310 + (absOffset - 1) * 235);
            const rotateY =
              total === 2
                ? index === 0
                  ? 8
                  : -8
                : offset === 0
                  ? 0
                  : Math.max(-24, Math.min(24, -offset * 12));
            const scale =
              total === 2
                ? isActive
                  ? 1
                  : 0.96
                : offset === 0
                  ? 1
                  : Math.max(0.75, 0.9 - (absOffset - 1) * 0.08);
            const opacity =
              total === 2
                ? 1
                : !isVisible
                  ? 0
                  : offset === 0
                    ? 1
                    : Math.max(0.45, 0.85 - (absOffset - 1) * 0.2);

            return (
              <div
                key={game.id}
                onClick={() => {
                  if (!isActive) setActiveIndex(index);
                }}
                style={{
                  transform: `translateX(${translateX}px) perspective(1200px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex: 30 - absOffset,
                  pointerEvents: isVisible ? "auto" : "none",
                }}
                className={`absolute w-[265px] sm:w-[290px] lg:w-[305px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isActive ? "" : "cursor-pointer"
                  }`}
              >
                <article
                  className={`relative aspect-[3/4.1] w-full rounded-[26px] overflow-hidden bg-slate-950 border-2 transition-all duration-500 ${isActive
                    ? "border-primary shadow-[0_28px_70px_-15px_color-mix(in_srgb,var(--primary)_45%,rgba(0,0,0,0.8))]"
                    : "border-white/15 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)]"
                    }`}
                >
                  {/* Full Cover Image */}
                  <img
                    src={game.imageUrl}
                    alt={game.title}
                    draggable={false}
                    className={`h-full w-full object-cover object-center transition-all duration-500 ${isActive ? "scale-100 brightness-100" : "brightness-75"
                      }`}
                  />

                  {/* Deep Bottom Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-transparent via-35% to-black" />
                  <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black via-black/85 to-transparent" />

                  {/* Top Row: Live Count + Circular Discord Logo */}
                  <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[11px] font-bold text-white">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                      </span>
                      <Users className="h-3 w-3 text-white/80" />
                      <span>{formatCompactNumber(game.playingCount)}</span>
                    </span>

                    {game.discordUrl ? (
                      <a
                        href={game.discordUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title={`Discord ${game.title}`}
                        aria-label={`Gabung Discord ${game.title}`}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-[#5865F2] backdrop-blur-md border border-white/30 text-white shadow-lg transition-all hover:scale-110"
                      >
                        <SocialPlatformIcon platform="discord" className="h-5 w-5" />
                      </a>
                    ) : (
                      <span
                        title="Discord"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white shadow-lg"
                      >
                        <SocialPlatformIcon platform="discord" className="h-5 w-5" />
                      </span>
                    )}
                  </div>

                  {/* Bottom Content */}
                  <div className="absolute inset-x-0 bottom-0 p-5 flex flex-col items-center text-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">
                      {game.developerName}
                    </span>

                    <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight leading-[1.06] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] line-clamp-2">
                      {game.title}
                    </h3>

                    <a
                      href={game.gameUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => handlePlayNow(e, game, isActive, index)}
                      className={`mt-2 w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 px-5 text-xs sm:text-sm font-black uppercase tracking-wider transition-all ${isActive
                        ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_6px_22px_-4px_color-mix(in_srgb,var(--primary)_65%,transparent)] hover:scale-[1.03] active:scale-[0.98]"
                        : "bg-white/15 text-white/85 border border-white/20"
                        }`}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Play Now</span>
                    </a>
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        {/* Dot Navigation Indicator */}
        {total > 1 && (
          <div className="mt-4 flex items-center justify-center gap-2">
            {games.map((game, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Pilih ${game.title}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${active
                    ? "w-7 bg-primary"
                    : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                    }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
