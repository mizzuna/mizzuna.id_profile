import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { PortalShell } from "@/components/portal/portal-shell";

async function PortalSessionGuard({ children }: { children: ReactNode }) {
  await connection();
  const session = await getCurrentSession();
  if (!session) {
    redirect("/portal/login");
  }

  let userData = {
    name: session.name,
    email: session.email,
    role: session.role as string,
    avatarUrl: null as string | null,
  };

  try {
    const prisma = getPrisma();
    const freshUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
      },
    });
    if (freshUser) {
      userData = freshUser;
    }
  } catch (error) {
    console.error("Failed to load fresh user:", error);
  }

  return <PortalShell user={userData}>{children}</PortalShell>;
}

export default function PortalProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <PortalSessionGuard>{children}</PortalSessionGuard>
    </Suspense>
  );
}
