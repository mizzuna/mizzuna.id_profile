"use client";

import React from "react";

export function PublicBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[350px] bg-gradient-to-b from-blue-500/5 via-indigo-500/5 to-transparent dark:from-blue-500/10 dark:via-indigo-500/5 dark:to-transparent blur-3xl" />
      <div className="absolute top-0 inset-x-0 h-px bg-border/40" />
    </div>
  );
}
