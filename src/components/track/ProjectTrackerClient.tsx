"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  HardHat,
  Loader2,
  MapPin,
  Radar,
  Ruler,
  Search,
  UserCheck,
} from "lucide-react";
import type {
  EngineerDTO,
  MilestoneDTO,
  SiteUpdateDTO,
} from "@/lib/data-service";
import {
  formatAssignedEngineers,
  isUnoptimizedImageUrl,
} from "@/lib/project-format";
import { PROJECT_CATEGORY_LABELS } from "@/lib/validations";
import {
  LightboxModal,
  type LightboxSlide,
} from "@/components/projects/LightboxModal";

interface TrackerPayload {
  projectCode: string;
  title: string;
  category: string;
  subcategory: string;
  status: string;
  location: string;
  areaSqFt: number;
  duration: string;
  deliveryLabel: string;
  expectedHandoverDate?: string | null;
  clientName: string;
  consultants: string;
  engineers?: EngineerDTO[];
  coverImage: string;
  progressPercent: number;
  isPublicPortfolio: boolean;
  slug: string | null;
  milestones: MilestoneDTO[];
  siteUpdates: SiteUpdateDTO[];
}

const SAMPLE_CODES = [
  { code: "SC-2026-042", label: "Nikhik Dhanpale Villa (Ongoing)" },
  { code: "SC-2026-105", label: "Deshmukh Annex (Private Build)" },
  { code: "SC-2026-031", label: "Vanguard Industrial PEB" },
  { code: "SC-2025-027", label: "Nexus Commercial Tower" },
];

export function ProjectTrackerClient({
  initialCode = "SC-2026-042",
}: {
  initialCode?: string;
}) {
  const [codeInput, setCodeInput] = useState(initialCode);
  const [tracker, setTracker] = useState<TrackerPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxSlides, setLightboxSlides] = useState<LightboxSlide[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  const lookupCode = useCallback(async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/track/${encodeURIComponent(clean)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setTracker(null);
        setError(data.error || "Project code not found.");
        return;
      }
      setTracker(data.tracker);
    } catch {
      setError("Unable to reach the project tracking server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      lookupCode(initialCode);
    }
  }, [initialCode, lookupCode]);

  const openPhotoLightbox = (photos: string[], title: string, startIdx = 0) => {
    const handledBy = tracker
      ? formatAssignedEngineers(tracker.engineers, tracker.consultants)
      : undefined;
    setLightboxSlides(
      photos.map((src, i) => ({
        src,
        title: `${title} — Site Photo ${i + 1}`,
        subtitle: tracker?.projectCode,
        categoryLabel: tracker
          ? PROJECT_CATEGORY_LABELS[
              tracker.category as keyof typeof PROJECT_CATEGORY_LABELS
            ] || tracker.category
          : undefined,
        areaLabel: tracker
          ? `${tracker.areaSqFt.toLocaleString("en-IN")} Sq. Ft.`
          : undefined,
        handledBy,
        location: tracker?.location,
      }))
    );
    setLightboxIdx(startIdx);
    setLightboxOpen(true);
  };

  const assignedEngineersList =
    tracker?.engineers && tracker.engineers.length > 0
      ? tracker.engineers
      : [];
  const handledBySummary = tracker
    ? formatAssignedEngineers(tracker.engineers, tracker.consultants)
    : "";

  return (
    <div className="space-y-8">
      {/* Code Search Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-architectural">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookupCode(codeInput);
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              placeholder="Enter your Project Code (e.g. SC-2026-042)"
              className="w-full rounded-xl border border-slate-300 bg-surface-muted py-3 pl-12 pr-4 font-mono text-sm font-bold uppercase text-navy-950 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-3 font-display text-sm font-bold text-navy-950 hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 transition"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Radar className="h-4 w-4" />
            )}
            <span>Track Live Progress</span>
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-500">Demo Codes:</span>
          {SAMPLE_CODES.map((sample) => (
            <button
              key={sample.code}
              type="button"
              onClick={() => {
                setCodeInput(sample.code);
                lookupCode(sample.code);
              }}
              className={`rounded-full border px-3 py-1 font-mono transition ${
                tracker?.projectCode === sample.code
                  ? "border-amber-500 bg-amber-50 font-bold text-amber-900"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300"
              }`}
            >
              {sample.code}{" "}
              <span className="font-sans text-[11px] text-slate-500">
                — {sample.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {loading && (
        <div className="space-y-4">
          <div className="h-44 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      )}

      {!loading && tracker && (
        <div className="space-y-8">
          {/* Overview Card */}
          <div className="overflow-hidden rounded-2xl border border-navy-800 bg-obsidian text-white shadow-architectural-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="relative min-h-[220px] lg:col-span-4">
                <Image
                  src={tracker.coverImage}
                  alt={tracker.title}
                  fill
                  unoptimized={isUnoptimizedImageUrl(tracker.coverImage)}
                  sizes="(max-width: 1024px) 100vw, 400px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent lg:bg-gradient-to-r" />
              </div>

              <div className="p-6 sm:p-8 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-500 px-3 py-1 font-mono text-xs font-bold text-navy-950">
                      {tracker.projectCode}
                    </span>
                    <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">
                      {tracker.status} &bull; {tracker.deliveryLabel}
                    </span>
                    {!tracker.isPublicPortfolio && (
                      <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-300">
                        Private Client Portal
                      </span>
                    )}
                  </div>

                  {tracker.slug && (
                    <Link
                      href={`/projects/${tracker.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300"
                    >
                      <span>View Public Case Study</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>

                <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                  {tracker.title}
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-3 text-xs text-slate-300 sm:grid-cols-3">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span className="truncate">{tracker.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono">
                    <Ruler className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>{tracker.areaSqFt.toLocaleString("en-IN")} Sq. Ft.</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span className="truncate">{tracker.clientName}</span>
                  </div>
                </div>

                {tracker.expectedHandoverDate && (
                  <p className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-xs text-amber-300">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      Expected Handover: {tracker.expectedHandoverDate}
                    </span>
                  </p>
                )}

                {/* Handling Engineers */}
                <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    <HardHat className="h-3.5 w-3.5" />
                    <span>Project Handled By</span>
                  </div>
                  {assignedEngineersList.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {assignedEngineersList.map((eng) => (
                        <span
                          key={eng.id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-white"
                        >
                          <strong className="font-display">{eng.name}</strong>
                          <span className="text-[11px] text-slate-300">
                            • {eng.designation}
                          </span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-slate-200">
                      {handledBySummary}
                    </p>
                  )}
                </div>

                {/* Overall Completion Bar */}
                <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-slate-300">
                      Overall Construction Completion
                    </span>
                    <span className="font-mono text-base font-bold text-amber-400">
                      {tracker.progressPercent}%
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${tracker.progressPercent}%` }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-emerald-400"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5-Stage Milestone Stepper + Site Update Logs */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-xl font-bold text-navy-950">
                5-Stage Execution Milestone Timeline
              </h3>
              <p className="text-xs text-slate-500">
                Foundation &rarr; Structure &rarr; MEP &rarr; Finishing &rarr;
                Handover
              </p>

              <div className="space-y-4">
                {tracker.milestones.map((ms) => {
                  const isDone = ms.status === "COMPLETED";
                  const isActive = ms.status === "IN_PROGRESS";
                  return (
                    <div
                      key={ms.id}
                      className={`rounded-2xl border bg-white p-5 shadow-sm transition ${
                        isActive
                          ? "border-amber-400 ring-2 ring-amber-500/15"
                          : isDone
                          ? "border-emerald-200"
                          : "border-slate-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                              isDone
                                ? "bg-emerald-600 text-white"
                                : isActive
                                ? "bg-amber-500 text-navy-950"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              `0${ms.orderIndex}`
                            )}
                          </span>
                          <div>
                            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-700">
                              {ms.stageKey}
                            </span>
                            <h4 className="font-display text-base font-bold text-navy-950">
                              {ms.title}
                            </h4>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              isDone
                                ? "bg-emerald-100 text-emerald-800"
                                : isActive
                                ? "bg-amber-100 text-amber-900"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {ms.status.replace("_", " ")} ({ms.progressPercent}%)
                          </span>
                        </div>
                      </div>

                      {ms.notes && (
                        <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {ms.notes}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap gap-4 font-mono text-[11px] text-slate-500">
                        {ms.targetDate && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-amber-600" />
                            Target: {ms.targetDate}
                          </span>
                        )}
                        {ms.completedAt && (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <Calendar className="h-3.5 w-3.5" />
                            Completed: {ms.completedAt}
                          </span>
                        )}
                      </div>

                      {ms.photos.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {ms.photos.map((photo, pIdx) => (
                            <button
                              key={`${photo}-${pIdx}`}
                              type="button"
                              onClick={() =>
                                openPhotoLightbox(ms.photos, ms.title, pIdx)
                              }
                              className="relative h-16 w-24 overflow-hidden rounded-lg border border-slate-200 hover:border-amber-500 transition"
                            >
                              <Image
                                src={photo}
                                alt={`${ms.title} progress photo`}
                                fill
                                unoptimized={isUnoptimizedImageUrl(photo)}
                                sizes="96px"
                                className="object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Engineer Site Logs */}
            <div className="space-y-4 lg:col-span-5">
              <h3 className="font-display text-xl font-bold text-navy-950">
                Engineer Field Logs &amp; Site Photos
              </h3>
              <p className="text-xs text-slate-500">
                Chronological inspection reports posted by Surbhi site engineers
              </p>

              {tracker.siteUpdates.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                  All milestone stage summaries are recorded on the left
                  timeline. No additional field bulletins logged yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {tracker.siteUpdates.map((upd) => (
                    <div
                      key={upd.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-500">
                        <span>{upd.engineerName}</span>
                        <span>
                          {new Date(upd.loggedAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <h4 className="mt-1.5 font-display text-base font-bold text-navy-950">
                        {upd.title}
                      </h4>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {upd.summary}
                      </p>

                      {upd.photoUrls.length > 0 && (
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          {upd.photoUrls.map((url, idx) => (
                            <button
                              key={`${url}-${idx}`}
                              type="button"
                              onClick={() =>
                                openPhotoLightbox(upd.photoUrls, upd.title, idx)
                              }
                              className="relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 hover:border-amber-500 transition"
                            >
                              <Image
                                src={url}
                                alt={upd.title}
                                fill
                                unoptimized={isUnoptimizedImageUrl(url)}
                                sizes="240px"
                                className="object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <LightboxModal
        slides={lightboxSlides}
        currentIndex={lightboxIdx}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIdx}
      />
    </div>
  );
}
