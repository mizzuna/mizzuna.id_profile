"use client";

import { useEffect, useState } from "react";
import { Sun, Sunrise, Sunset, Moon, Sparkles } from "lucide-react";

export function TimeGreeting({ name }: { name?: string | null }) {
  const [greeting, setGreeting] = useState("Selamat datang");
  const [timeCategory, setTimeCategory] = useState<
    "pagi" | "siang" | "sore" | "malam" | "default"
  >("default");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) {
      setGreeting("Selamat pagi");
      setTimeCategory("pagi");
    } else if (hour >= 11 && hour < 15) {
      setGreeting("Selamat siang");
      setTimeCategory("siang");
    } else if (hour >= 15 && hour < 18) {
      setGreeting("Selamat sore");
      setTimeCategory("sore");
    } else {
      setGreeting("Selamat malam");
      setTimeCategory("malam");
    }
  }, []);

  const displayName = name || "Admin";

  const renderIcon = () => {
    switch (timeCategory) {
      case "pagi":
        return <Sunrise className="w-4 h-4 text-amber-500 shrink-0 inline-block" />;
      case "siang":
        return <Sun className="w-4 h-4 text-amber-500 shrink-0 inline-block" />;
      case "sore":
        return <Sunset className="w-4 h-4 text-orange-500 shrink-0 inline-block" />;
      case "malam":
        return <Moon className="w-4 h-4 text-indigo-400 shrink-0 inline-block" />;
      default:
        return <Sparkles className="w-4 h-4 text-amber-400 shrink-0 inline-block" />;
    }
  };

  if (!mounted) {
    return (
      <span className="truncate whitespace-nowrap inline-flex items-center gap-1.5 min-w-0">
        <Sparkles className="w-4 h-4 text-amber-400 shrink-0 inline-block" />
        <span>Selamat datang, {displayName}</span>
      </span>
    );
  }

  return (
    <span className="truncate whitespace-nowrap inline-flex items-center gap-1.5 min-w-0">
      {renderIcon()}
      <span>
        {greeting}, {displayName}
      </span>
    </span>
  );
}
