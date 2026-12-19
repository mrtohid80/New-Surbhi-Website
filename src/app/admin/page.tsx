import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import {
  getAdminDashboardCounts,
  listEngineers,
  listProjects,
} from "@/lib/data-service";
import { getStorageConfigurationStatus } from "@/lib/storage";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [initialCounts, projects, engineers] = await Promise.all([
    getAdminDashboardCounts(),
    listProjects({ includePrivate: true }),
    listEngineers(),
  ]);

  const storageStatus = getStorageConfigurationStatus();

  return (
    <AdminDashboardClient
      adminName={session.name}
      adminUsername={session.username || session.email}
      currentAdminId={session.sub}
      initialCounts={initialCounts}
      initialProjects={projects}
      initialEngineers={engineers}
      storageStatus={storageStatus}
    />
  );
}
