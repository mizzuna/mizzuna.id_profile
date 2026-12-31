"use client";

import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import "@/app/css/footer.css";

export function AppFooter() {
  const [isLiked, setIsLiked] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
    const savedLike = localStorage.getItem("footer_liked");
    if (savedLike === "true") {
      setIsLiked(true);
    }
  }, []);

  const toggleLike = () => {
    const newValue = !isLiked;
    setIsLiked(newValue);
    localStorage.setItem("footer_liked", String(newValue));

    if (newValue) {
      setIsAnimating(false);
      setTimeout(() => {
        setIsAnimating(true);
      }, 50);
    } else {
      setIsAnimating(false);
    }
  };

  return (
    <footer className="py-4 px-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-sm transition-colors duration-300 z-10 mt-auto md:mx-4 md:mb-4 md:rounded-3xl">
      <div className="mx-auto max-w-screen-xl flex flex-col md:flex-row items-center justify-center text-xs font-semibold text-slate-500 dark:text-slate-400 gap-1 md:gap-2">
        <span className="text-center">
          <span>&copy; {year} mizzuna.id.</span>
          <span className="block md:inline md:ml-1">All Rights Reserved.</span>
        </span>
        <span className="hidden md:inline text-slate-300 dark:text-slate-700">|</span>
        <span className="flex items-center gap-1">
          Developed by Mizzuna with
          <button
            type="button"
            onClick={toggleLike}
            className="group relative text-rose-500 hover:text-rose-600 transition-colors duration-200 focus:outline-none ml-0.5 cursor-pointer"
            title="Click to like"
            aria-label="Like footer"
          >
            {isAnimating && (
              <span className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
                <span className="particle p1"></span>
                <span className="particle p2"></span>
                <span className="particle p3"></span>
                <span className="particle p4"></span>
                <span className="particle p5"></span>
                <span className="particle p6"></span>
                <span className="particle p7"></span>
                <span className="particle p8"></span>
              </span>
            )}
            <Heart
              className={`w-4 h-4 relative z-10 transition-all duration-300 ${
                isAnimating
                  ? "like-bounce text-rose-500"
                  : isLiked
                  ? "text-rose-500"
                  : "text-slate-400 dark:text-slate-500"
              } ${isLiked ? "fill-current" : "fill-transparent"}`}
            />
          </button>
        </span>
      </div>
    </footer>
  );
}
