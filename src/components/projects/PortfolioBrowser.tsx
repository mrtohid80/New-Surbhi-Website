"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Expand,
  HardHat,
  MapPin,
  Ruler,
  Search,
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

const CATEGORY_TABS = [
  { id: "ALL", label: "All Categories" },
  { id: "RESIDENTIAL", label: "Residential" },
  { id: "COMMERCIAL", label: "Commercial" },
  { id: "INDUSTRIAL", label: "Industrial" },
  { id: "INFRASTRUCTURE", label: "Infrastructure" },
  { id: "INTERIOR", label: "Interior" },
];

const STATUS_TABS = [
  { id: "ALL", label: "All Statuses" },
  { id: "COMPLETED", label: "Completed" },
  { id: "ONGOING", label: "Ongoing" },
  { id: "UPCOMING", label: "Upcoming" },
];

export function PortfolioBrowser({
  initialProjects,
  initialCategory = "ALL",
}: {
  initialProjects: PublicProjectDTO[];
  initialCategory?: string;
}) {
  const [projects, setProjects] = useState<PublicProjectDTO[]>(initialProjects);
  const [category, setCategory] = useState(initialCategory);
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category !== "ALL") params.set("category", category);
        if (status !== "ALL") params.set("status", status);
        if (search.trim()) params.set("q", search.trim());

        const res = await fetch(`/api/projects?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (res.ok) {
          const data = (await res.json()) as { projects: PublicProjectDTO[] };
          setProjects(data.projects);
        }
      } catch {
        // Ignore aborts
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [category, status, search]);

  const slides: LightboxSlide[] = projects.map((p) => ({
    src: p.coverImage,
    title: p.title,
    subtitle: p.subcategory,
    description: p.summary,
    categoryLabel: PROJECT_CATEGORY_LABELS[p.category] || p.category,
    areaLabel: `${p.areaSqFt.toLocaleString("en-IN")} Sq. Ft.`,
    handledBy: formatAssignedEngineers(p.engineers, p.consultants),
    location: p.location,
    statusLabel: p.status,
  }));

  return (
    <div className="space-y-8">
      {/* Filter Controls Bar */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Category layoutId pills */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`relative rounded-full px-4 py-2 font-display text-xs font-bold transition ${
                    active ? "text-navy-950" : "text-slate-600 hover:text-navy-950"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projectsCategoryFilter"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-amber-400"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, client, engineer, city..."
              className="w-full rounded-xl border border-slate-200 bg-surface-muted py-2.5 pl-10 pr-4 text-sm text-navy-950 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((st) => {
              const active = status === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatus(st.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-navy-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-xs text-slate-500">
            Showing {projects.length} project{projects.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {/* Skeleton Loader vs Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[420px] animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-navy-950">
            No matching projects found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search query or switching category/status filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("ALL");
              setStatus("ALL");
              setSearch("");
            }}
            className="mt-4 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-navy-950"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => {
            const handledBy = formatAssignedEngineers(
              project.engineers,
              project.consultants
            );
            const categoryLabel =
              PROJECT_CATEGORY_LABELS[project.category] || project.category;

            return (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-architectural-lg"
              >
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
                      className={`rounded-full px-2.5 py-1 font-display text-[11px] font-bold uppercase ${
                        project.status === "ONGOING"
                          ? "bg-obsidian/85 text-amber-300 border border-amber-400/40"
                          : project.status === "UPCOMING"
                          ? "bg-sky-500 text-white"
                          : "bg-emerald-500 text-white"
                      }`}
                    >
                      {project.status}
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
                    aria-label={`Expand ${project.title}`}
                    className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-obsidian/85 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500 hover:text-navy-950 transition"
                  >
                    <Expand className="h-3.5 w-3.5" />
                    <span>Gallery</span>
                  </button>

                  <span className="absolute bottom-3 left-3.5 font-mono text-[11px] font-bold text-amber-300">
                    {project.projectCode}
                  </span>
                </div>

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

                    <h2 className="mt-2 font-display text-lg font-bold text-navy-950 group-hover:text-amber-700 transition">
                      <Link href={`/projects/${project.slug}`}>
                        {project.title}
                      </Link>
                    </h2>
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
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200/80 bg-amber-50 px-2.5 py-1 font-mono font-bold text-navy-950">
                      <Ruler className="h-3.5 w-3.5 text-amber-600" />
                      {project.areaSqFt.toLocaleString("en-IN")} Sq. Ft.
                    </span>

                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1 font-display font-bold text-navy-900 hover:text-amber-600 transition"
                    >
                      <span>Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <LightboxModal
        slides={slides}
        currentIndex={lightboxIdx}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIdx}
      />
    </div>
  );
}
