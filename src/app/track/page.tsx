import type { Metadata } from "next";
import { ProjectTrackerClient } from "@/components/track/ProjectTrackerClient";
import { COMPANY_INFO } from "@/lib/company";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Client Project Progress Tracker",
  description: `Track live construction milestones, engineer logs, and site photos using your unique ${COMPANY_INFO.name} Project Code.`,
};

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;

  return (
    <div className="bg-surface-muted min-h-screen pb-20">
      <section className="relative overflow-hidden bg-obsidian py-16 text-white">
        <div className="blueprint-grid-bg pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-300">
            Live Construction Telemetry
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Client Project{" "}
            <span className="text-amber-400">Progress Tracker</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Enter your unique Surbhi Project Code to inspect real-time milestone
            stages from Foundation through Handover, site photographs, and
            engineer inspection notes.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <ProjectTrackerClient initialCode={code || "SC-2026-042"} />
      </section>
    </div>
  );
}
