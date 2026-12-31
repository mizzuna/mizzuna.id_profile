import type { ReactNode } from "react";
import { PublicBackground } from "@/components/public/public-background";
import { PublicNavbar } from "@/components/public/public-navbar";
import { PublicFooter } from "@/components/public/public-footer";
import { ScrollToTop } from "@/components/public/scroll-to-top";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-500 relative flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      <PublicBackground />
      <PublicNavbar />
      <main className="flex-1 space-y-4 relative z-10 pt-20 sm:pt-24">{children}</main>
      <PublicFooter />
      <ScrollToTop />
    </div>
  );
}
