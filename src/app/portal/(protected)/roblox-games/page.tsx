import { Suspense } from "react";
import { connection } from "next/server";
import { getRobloxGames } from "@/lib/roblox";
import { RobloxGamesManager } from "@/components/portal/roblox-games-manager";

async function RobloxGamesLoader() {
  await connection();
  const games = await getRobloxGames(false);
  return <RobloxGamesManager initialGames={games} />;
}

export default function RobloxGamesPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Memuat daftar game Roblox...
        </div>
      }
    >
      <RobloxGamesLoader />
    </Suspense>
  );
}
