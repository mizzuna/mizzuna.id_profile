import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/portal/profile-form";

async function ProfileLoader() {
  await connection();
  const session = await getCurrentSession();
  if (!session) {
    redirect("/portal/login");
  }

  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
    },
  });

  if (!user) {
    redirect("/portal/login");
  }

  return <ProfileForm initialUser={user} />;
}

export default function ProfileSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">Memuat profil...</div>
      }
    >
      <ProfileLoader />
    </Suspense>
  );
}
