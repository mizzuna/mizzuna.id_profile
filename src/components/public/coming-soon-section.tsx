import React from "react";

export function ComingSoonSection() {
  return (
    <section className="relative flex min-h-[calc(100vh-14rem)] items-center justify-center px-4 py-20">
      <div className="pointer-events-none absolute h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-primary/15 blur-[100px]" />

      <h1 className="relative z-10 text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white text-center">
        Coming <span className="text-primary">Soon</span>
      </h1>
    </section>
  );
}
