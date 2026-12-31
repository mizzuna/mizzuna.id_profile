import { Suspense } from "react";
import { connection } from "next/server";
import { getWebsiteProfile } from "@/lib/website-service";
import { WebsiteSettingsForm } from "@/components/portal/website-settings-form";

async function WebsiteSettingsLoader() {
  await connection();
  const profile = await getWebsiteProfile();
  return <WebsiteSettingsForm initialProfile={profile} />;
}

export default function WebsiteSettingsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Memuat pengaturan...</div>}>
      <WebsiteSettingsLoader />
    </Suspense>
  );
}
