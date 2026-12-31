"use client";

import { LayoutDashboard } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";

export default function PortalDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Area admin portal mizzuna.id"
        icon={LayoutDashboard}
      />
      {/* Konten dashboard */}
    </div>
  );
}
