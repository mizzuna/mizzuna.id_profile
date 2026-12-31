"use client";

import React, { useState } from "react";
import { Bell, CheckCircle2 } from "lucide-react";

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-all cursor-pointer flex items-center justify-center shrink-0"
        aria-label="Notifikasi"
        title="Notifikasi"
      >
        <Bell className="w-5 h-5" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl border border-border bg-card shadow-xl z-50 overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="text-xs font-bold text-foreground">
                Notifikasi
              </span>
              <span className="text-[10px] font-semibold text-muted-foreground">
                Terbaru
              </span>
            </div>

            <div className="px-4 py-8 flex flex-col items-center justify-center text-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <p className="text-xs font-semibold text-foreground">
                Tidak ada notifikasi baru
              </p>
              <p className="text-[11px] text-muted-foreground">
                Semua aktivitas sistem akan muncul di sini.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
