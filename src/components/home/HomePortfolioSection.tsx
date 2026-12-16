"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Compass,
  Expand,
  HardHat,
  MapPin,
  Ruler,
  UserCheck,
} from "lucide-react";
import type { PublicProjectDTO } from "@/lib/data-service";
import {
  formatAssignedEngineers,
  isUnoptimizedImageUrl,
} from "@/lib/project-format";
import { PROJECT_CATEGORY_LABELS } from "@/lib/validations";
import {
  LightboxModal,
  type LightboxSlide,
} from "@/components/projects/LightboxModal";
import { Reveal } from "@/components/motion/MotionPrimitives";

const CATEGORIES = [
  { id: "ALL", label: "All Works" },
  { id: "RESIDENTIAL", label: "Residential" },
  { id: "COMMERCIAL", label: "Commercial" },
  { id: "INDUSTRIAL", label: "Industrial & PEB" },
  { id: "INTERIOR", label: "Interior" },
  { id: "ONGOING", label: "Ongoing Sites" },
] as const;

export function HomePortfolioSection({
  projects,
}: {
  projects: PublicProjectDTO[];
}) {
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (activeFilter === "ALL") return true;
      if (activeFilter === "ONGOING") return p.status === "ONGOING";
      return p.category === activeFilter;
    });
  }, [projects, activeFilter]);

  const slides: LightboxSlide[] = useMemo(
    () =>
      filtered.map((p) => ({
        src: p.coverImage,
        title: p.title,
        subtitle: p.subcategory,
        description: p.summary,
        categoryLabel: PROJECT_CATEGORY_LABELS[p.category] || p.category,
        areaLabel: `${p.areaSqFt.toLocaleString("en-IN")} Sq. Ft.`,
        handledBy: formatAssignedEngineers(p.engineers, p.consultants),
        location: p.location,
        statusLabel: p.status,
      })),
    [filtered]
  );

  return (
    <section id="projects" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-800">
              Architectural &amp; Engineering Showcase
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
              Selected Project <span className="text-amber-600">Portfolio</span>
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 sm:text-base">
              Luxury villas, 3D elevations, corporate towers, turnkey interiors,
              and PEB industrial builds executed across Solapur and Maharashtra.
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-xl border border-navy-900 px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-navy-900 hover:bg-navy-900 hover:text-white transition"
          >
            <Compass className="h-4 w-4" />
            <span>Open Full Portfolio &amp; Search</span>
          </Link>
        </Reveal>

        {/* Framer Motion layoutId Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
          {CATEGORIES.map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`relative rounded-full px-4 py-2 font-display text-xs font-bold transition ${
                  active ? "text-navy-950" : "text-slate-600 hover:text-navy-950"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="homePortfolioFilterPill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-amber-400"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Project Grid */}
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, index) => {
            const handledBy = formatAssignedEngineers(
              project.engineers,
              project.consultants
            );
            const categoryLabel =
              PROJECT_CATEGORY_LABELS[project.category] || project.category;

            return (
              <motion.article
                layout
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(index * 0.04, 0.25),
                }}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-architectural-lg"
              >
                {/* Image Header */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy-950">
                  <Image
                    src={project.coverImage}
                    alt={project.title}
                    fill
                    unoptimized={isUnoptimizedImageUrl(project.coverImage)}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/20" />

                  <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-amber-400 px-2.5 py-1 font-display text-[11px] font-bold text-navy-950 shadow-sm">
                      {categoryLabel}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 font-display text-[11px] font-bold uppercase tracking-wide ${
                        project.status === "ONGOING"
                          ? "bg-obsidian/85 text-amber-300 border border-amber-400/40"
                          : project.status === "UPCOMING"
                          ? "bg-sky-500 text-white"
                          : "bg-emerald-500 text-white"
                      }`}
                    >
                      {project.status === "ONGOING"
                        ? "Ongoing"
                        : project.status === "UPCOMING"
                        ? "Upcoming"
                        : "Completed"}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-obsidian/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur">
                      <Ruler className="h-3 w-3 text-amber-400" />
                      {project.areaSqFt.toLocaleString("en-IN")} Sq. Ft.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setLightboxIdx(index);
                      setLightboxOpen(true);
                    }}
                    aria-label={`Expand ${project.title} photo`}
                    className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-obsidian/85 px-3 py-1.5 text-xs font-semibold text-white opacity-95 backdrop-blur hover:bg-amber-500 hover:text-navy-950 transition"
                  >
                    <Expand className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </button>

                  <span className="absolute bottom-3 left-3.5 font-mono text-[11px] font-bold text-amber-300">
                    {project.projectCode}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span className="truncate">{project.location}</span>
                      </span>
                      <span className="shrink-0 font-mono font-semibold text-navy-900">
                        {project.deliveryLabel}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold text-navy-950 group-hover:text-amber-700 transition">
                      <Link href={`/projects/${project.slug}`}>
                        {project.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {project.summary}
                    </p>

                    <div className="mt-4 space-y-1.5 rounded-xl bg-surface-muted p-3 text-xs text-slate-700">
                      <p className="flex items-center gap-2">
                        <UserCheck className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span className="truncate">
                          <strong>Client:</strong> {project.clientName}
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <HardHat className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span className="line-clamp-2">
                          <strong>Handled by:</strong> {handledBy}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 font-mono font-bold text-navy-950 border border-amber-200/80">
                      <Ruler className="h-3.5 w-3.5 text-amber-600" />
                      {project.areaSqFt.toLocaleString("en-IN")} Sq. Ft.
                    </span>

                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1 font-display font-bold text-navy-900 hover:text-amber-600 transition"
                    >
                      <span>View Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      <LightboxModal
        slides={slides}
        currentIndex={lightboxIdx}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIdx}
      />
    </section>
  );
}
