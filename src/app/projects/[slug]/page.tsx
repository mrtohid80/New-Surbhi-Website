import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  FileDown,
  HardHat,
  MapPin,
  Radar,
  Ruler,
  UserCheck,
} from "lucide-react";
import { getProjectBySlug } from "@/lib/data-service";
import { COMPANY_INFO } from "@/lib/company";
import { formatAssignedEngineers } from "@/lib/project-format";
import { PROJECT_CATEGORY_LABELS } from "@/lib/validations";
import {
  ProjectDetailActions,
  ProjectDetailGallery,
} from "@/components/projects/ProjectDetailGallery";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project || !project.isPublicPortfolio) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} | ${COMPANY_INFO.name}`,
      description: project.summary,
      images: [
        {
          url: project.coverImage,
          alt: project.title,
        },
      ],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project || !project.isPublicPortfolio) {
    notFound();
  }

  const handledBy = formatAssignedEngineers(
    project.engineers,
    project.consultants
  );
  const categoryLabel =
    PROJECT_CATEGORY_LABELS[project.category] || project.category;

  return (
    <div className="bg-surface-muted min-h-screen pb-20">
      {/* Header Banner */}
      <section className="relative overflow-hidden bg-obsidian py-14 text-white">
        <div className="blueprint-grid-bg pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 hover:text-amber-300 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Project Portfolio</span>
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-amber-500 px-3 py-1 font-mono text-xs font-bold text-navy-950">
              {project.projectCode}
            </span>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">
              {categoryLabel} &bull; {project.subcategory}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                project.status === "ONGOING"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
              }`}
            >
              {project.status} &bull; {project.deliveryLabel}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {project.title}
          </h1>

          <div className="mt-5 flex flex-wrap gap-6 text-sm text-slate-300">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-amber-400" />
              {project.location}
            </span>
            <span className="inline-flex items-center gap-2 font-mono">
              <Ruler className="h-4 w-4 text-amber-400" />
              {project.areaSqFt.toLocaleString("en-IN")} Sq.Ft.
            </span>
            <span className="inline-flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-amber-400" />
              Client: {project.clientName}
            </span>
            <span className="inline-flex items-center gap-2">
              <HardHat className="h-4 w-4 text-amber-400" />
              Handled by: {handledBy}
            </span>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Gallery & Highlights */}
          <div className="lg:col-span-8 space-y-8">
            <ProjectDetailGallery project={project} />

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-display text-2xl font-bold text-navy-950">
                Architectural &amp; Engineering Scope
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {project.description}
              </p>

              {project.highlights.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-6">
                  <h3 className="font-display text-base font-bold text-navy-950">
                    Key Technical Highlights
                  </h3>
                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {project.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-2.5 rounded-xl bg-surface-muted p-3.5 text-xs font-medium text-slate-700"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Right Technical Spec Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-architectural">
              <h2 className="font-display text-lg font-bold text-navy-950">
                Technical Specifications
              </h2>
              <dl className="mt-4 divide-y divide-slate-100 text-sm">
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-slate-500">Project Code</dt>
                  <dd className="font-mono font-bold text-navy-950">
                    {project.projectCode}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-slate-500">Built-Up Area</dt>
                  <dd className="font-mono font-semibold text-navy-950">
                    {project.areaSqFt.toLocaleString("en-IN")} Sq.Ft.
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-slate-500">Execution Duration</dt>
                  <dd className="font-semibold text-navy-950">
                    {project.duration}
                  </dd>
                </div>
                {project.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex justify-between gap-4 py-3"
                  >
                    <dt className="text-slate-500">{spec.label}</dt>
                    <dd className="text-right font-semibold text-navy-950">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                <ProjectDetailActions project={project} />

                <a
                  href={`/api/projects/${project.slug}/brochure`}
                  download
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-navy-900 px-5 py-3 font-display text-sm font-semibold text-navy-900 hover:bg-navy-900 hover:text-white transition"
                >
                  <FileDown className="h-4 w-4" />
                  <span>Download PDF Brochure</span>
                </a>

                {project.milestones && project.milestones.length > 0 && (
                  <Link
                    href={`/track?code=${encodeURIComponent(project.projectCode)}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-surface-muted px-5 py-3 font-display text-xs font-bold uppercase tracking-wider text-navy-900 hover:bg-slate-200 transition"
                  >
                    <Radar className="h-4 w-4 text-amber-600" />
                    <span>Inspect Live Milestone Tracker</span>
                  </Link>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
