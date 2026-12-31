import { Suspense } from "react";
import { connection } from "next/server";
import { getRobloxGames } from "@/lib/roblox";
import { RobloxShowcase } from "@/components/public/roblox-showcase";

async function RobloxShowcaseLoader() {
  await connection();
  const games = await getRobloxGames(true);
  return <RobloxShowcase games={games} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex justify-center">
          <div className="w-[285px] aspect-[3/4] rounded-[28px] bg-muted/40 animate-pulse" />
        </div>
      }
    >
      <RobloxShowcaseLoader />
    </Suspense>
  );
}
