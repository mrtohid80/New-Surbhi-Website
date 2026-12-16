import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import {
  getHeroShowcase,
  listAdminUsers,
  listApplications,
  listEngineers,
  listProjects,
  listQuotes,
  listTestimonials,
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

  const [
    quotes,
    projects,
    engineers,
    adminUsers,
    testimonials,
    applications,
    heroShowcase,
  ] = await Promise.all([
    listQuotes(),
    listProjects({ includePrivate: true }),
    listEngineers(),
    listAdminUsers(),
    listTestimonials(),
    listApplications(),
    getHeroShowcase(),
  ]);

  const storageStatus = getStorageConfigurationStatus();

  return (
    <AdminDashboardClient
      adminName={session.name}
      adminUsername={session.username || session.email}
      currentAdminId={session.sub}
      initialQuotes={quotes}
      initialProjects={projects}
      initialEngineers={engineers}
      initialAdminUsers={adminUsers}
      initialTestimonials={testimonials}
      initialApplications={applications}
      initialHeroShowcase={heroShowcase}
      storageStatus={storageStatus}
    />
  );
}
