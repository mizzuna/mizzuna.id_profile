import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getWebsiteProfile } from "@/lib/website-service";
import { LinkProfileView } from "@/components/public/link-profile-view";

export const metadata: Metadata = {
  title: "Links",
  description: "Tautan resmi mizzuna.id",
};

async function LinkProfileLoader() {
  await connection();
  const profile = await getWebsiteProfile();
  return <LinkProfileView profile={profile} />;
}

export default function LinkProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-slate-200 dark:bg-slate-950" />
      }
    >
      <LinkProfileLoader />
    </Suspense>
  );
}
