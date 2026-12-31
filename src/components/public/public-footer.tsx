"use client";

import React, { useState, useEffect } from "react";
import { AppBrandLogo } from "@/components/brand/app-brand-logo";

export function PublicFooter() {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="relative z-10 border-t border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-[#0a0d2c]/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-center justify-between gap-6 mb-8">
          <div className="shrink-0 flex items-center">
            <AppBrandLogo size="lg" href="/" />
          </div>
        </div>

        <div className="border-t border-slate-200/60 dark:border-slate-800/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
            &copy; {year} mizzuna.id. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
