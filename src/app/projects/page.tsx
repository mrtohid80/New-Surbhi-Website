import type { Metadata } from "next";
import { listProjects } from "@/lib/data-service";
import { PortfolioBrowser } from "@/components/projects/PortfolioBrowser";
import { COMPANY_INFO } from "@/lib/company";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Project Portfolio & Case Studies",
  description: `Explore residential luxury villas, commercial towers, industrial PEB facilities, and ongoing turnkey builds by ${COMPANY_INFO.name}.`,
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const initialCategory = category ? category.toUpperCase() : "ALL";
  const projects = await listProjects({ includePrivate: false });

  return (
    <div className="bg-surface-muted min-h-screen">
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-obsidian py-16 text-white">
        <div className="blueprint-grid-bg pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-300">
            Architectural &amp; Civil Case Studies
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Our Project <span className="text-amber-400">Portfolio</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Filter completed landmarks and active construction sites across
            Residential, Commercial, Industrial PEB, and Civil Infrastructure.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <PortfolioBrowser
          initialProjects={projects}
          initialCategory={initialCategory}
        />
      </section>
    </div>
  );
}
