"use client";

import React, { useEffect } from "react";
import type { LucideIcon } from "lucide-react";

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  icon: Icon,
  actions,
}: PageHeaderProps) {
  useEffect(() => {
    if (typeof window !== "undefined" && title) {
      document.title = `${title} | mizzuna.id`;
    }
  }, [title]);

  return (
    <div className="relative z-10 w-full mb-4 sm:mb-6">
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-4 md:p-5 shadow-sm transition-colors duration-300">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4 w-full">
          {/* Icon + Judul Halaman */}
          <div className="flex items-center gap-3 w-full md:w-auto min-w-0">
            {Icon && (
              <div className="w-10 h-10 md:w-11 md:h-11 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary flex items-center justify-center shrink-0 border border-primary/20 shadow-xs">
                <Icon className="w-5 h-5" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h2 className="font-extrabold text-lg sm:text-xl md:text-2xl text-slate-900 dark:text-slate-100 leading-tight tracking-tight">
                {title}
              </h2>
              {description && (
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate">
                  {description}
                </p>
              )}
            </div>
          </div>

          {/* Tombol Aksi */}
          {actions && (
            <div className="w-full md:w-auto shrink-0 mt-1 md:mt-0">
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
