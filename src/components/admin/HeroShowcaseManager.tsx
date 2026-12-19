"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  RotateCcw,
  Save,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { COMPANY_INFO } from "@/lib/company";
import type { HeroShowcaseDTO, PublicProjectDTO } from "@/lib/data-service";
import { DEFAULT_HERO_SHOWCASE } from "@/lib/seed-data";

export function HeroShowcaseManager({
  initialHero,
  projects,
  onHeroUpdated,
  onNotify,
}: {
  initialHero: HeroShowcaseDTO;
  projects: PublicProjectDTO[];
  onHeroUpdated: (hero: HeroShowcaseDTO) => void;
  onNotify: (msg: string) => void;
}) {
  const [form, setForm] = useState({
    imageUrl: initialHero.imageUrl,
    projectCode: initialHero.projectCode,
    statusLabel: initialHero.statusLabel,
    title: initialHero.title,
    subtitle: initialHero.subtitle,
    consultants: initialHero.consultants,
    consultantRole: initialHero.consultantRole,
    caseStudyHref: initialHero.caseStudyHref,
    projectsCompletedValue:
      initialHero.projectsCompletedValue ||
      DEFAULT_HERO_SHOWCASE.projectsCompletedValue,
    projectsCompletedLabel:
      initialHero.projectsCompletedLabel ||
      DEFAULT_HERO_SHOWCASE.projectsCompletedLabel,
    projectsCompletedSubtitle:
      initialHero.projectsCompletedSubtitle ||
      DEFAULT_HERO_SHOWCASE.projectsCompletedSubtitle,
  });

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAtLabel, setSavedAtLabel] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadPhoto = async (file: File) => {
    setError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG, and WEBP images are supported.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Maximum image size is 10 MB.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Image upload failed.");
      }
      const nextUrl: string = data.url || data.asset?.url;
      if (!nextUrl) throw new Error("Upload completed without an image URL.");
      setForm((prev) => ({ ...prev, imageUrl: nextUrl }));
      onNotify("Hero building photo uploaded. Click Save Hero Showcase to publish.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed.";
      setError(msg);
      onNotify(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleLoadFromProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return;

    const assignedNames =
      proj.engineers.length > 0
        ? proj.engineers.map((e) => e.name).join(", ")
        : proj.consultants;

    const statusBadge =
      proj.status === "ONGOING"
        ? `Ongoing • ${proj.progressPercent}% Complete`
        : proj.status === "COMPLETED"
        ? `Completed • ${proj.deliveryLabel}`
        : `Upcoming • ${proj.deliveryLabel}`;

    const cityOnly = proj.location.split(",")[0].trim();

    setForm((prev) => ({
      ...prev,
      imageUrl: proj.coverImage,
      projectCode: proj.projectCode,
      statusLabel: statusBadge,
      title: proj.title,
      subtitle: `${cityOnly} • ${proj.areaSqFt.toLocaleString("en-IN")} Sq.Ft. ${proj.subcategory}`,
      consultants: assignedNames,
      consultantRole: "Project Consultants",
      caseStudyHref: proj.isPublicPortfolio
        ? `/projects/${proj.slug}`
        : `/track?code=${encodeURIComponent(proj.projectCode)}`,
    }));
    onNotify(`Loaded details from "${proj.title}". Click Save to publish.`);
  };

  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedAtLabel(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/hero", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to save Hero Showcase.");
      }
      onHeroUpdated(data.hero);
      setSavedAtLabel("Saved live to homepage");
      onNotify("Hero Showcase updated live on the homepage!");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to save Hero Showcase.";
      setError(msg);
      onNotify(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setSelectedProjectId("");
    setError(null);
    setSavedAtLabel(null);
    setForm({
      imageUrl: DEFAULT_HERO_SHOWCASE.imageUrl,
      projectCode: DEFAULT_HERO_SHOWCASE.projectCode,
      statusLabel: DEFAULT_HERO_SHOWCASE.statusLabel,
      title: DEFAULT_HERO_SHOWCASE.title,
      subtitle: DEFAULT_HERO_SHOWCASE.subtitle,
      consultants: DEFAULT_HERO_SHOWCASE.consultants,
      consultantRole: DEFAULT_HERO_SHOWCASE.consultantRole,
      caseStudyHref: DEFAULT_HERO_SHOWCASE.caseStudyHref,
      projectsCompletedValue: DEFAULT_HERO_SHOWCASE.projectsCompletedValue,
      projectsCompletedLabel: DEFAULT_HERO_SHOWCASE.projectsCompletedLabel,
      projectsCompletedSubtitle:
        DEFAULT_HERO_SHOWCASE.projectsCompletedSubtitle,
    });
    onNotify("Restored default Hero Showcase values into form.");
  };

  return (
    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left: Hero Showcase Editor Form */}
      <form
        onSubmit={handleSaveHero}
        className="space-y-5 rounded-2xl border border-amber-300/80 bg-white p-6 shadow-architectural lg:col-span-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
              <Sparkles className="h-3 w-3" />
              Homepage Hero Showcase
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-navy-950">
              Edit Featured Hero Building Card
            </h2>
            <p className="text-xs text-slate-500">
              Update the flagship photo and card details shown on the homepage
              Hero section without code edits.
            </p>
          </div>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5 text-amber-600" />
            <span>View Live Home</span>
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        {/* Quick-Fill from Existing Project */}
        <div className="rounded-xl border border-slate-200 bg-surface-muted p-4">
          <label
            htmlFor="hero-project-prefill"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-900"
          >
            Quick-Fill from Existing Project (Optional)
          </label>
          <select
            id="hero-project-prefill"
            value={selectedProjectId}
            onChange={(e) => handleLoadFromProject(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-950 focus:border-amber-500 focus:outline-none"
          >
            <option value="">
              Load details from an existing Project...
            </option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.projectCode} — {p.title} ({p.location})
              </option>
            ))}
          </select>
        </div>

        {/* Drag & Drop Photo Upload + Direct URL */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
            Featured Building Photo *
          </label>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleUploadPhoto(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition ${
              isDragging
                ? "border-amber-500 bg-amber-50"
                : "border-slate-300 bg-surface-muted hover:border-amber-400 hover:bg-amber-50/40"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadPhoto(file);
                e.target.value = "";
              }}
            />

            {uploading ? (
              <div className="flex items-center gap-2 text-xs font-bold text-navy-950">
                <Loader2 className="h-5 w-5 animate-spin text-amber-500" />
                <span>Uploading photo...</span>
              </div>
            ) : (
              <div className="space-y-1">
                <UploadCloud className="mx-auto h-7 w-7 text-amber-600" />
                <p className="font-display text-xs font-bold text-navy-950">
                  Drag &amp; drop new building photo or click to browse
                </p>
                <p className="text-[11px] text-slate-500">
                  JPG, PNG, WEBP up to 10 MB
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Or Direct Image URL
            </label>
            <input
              type="text"
              required
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="/images/ongoing.jpg or https://..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Editable Card Text Fields */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              Project Code *
            </label>
            <input
              type="text"
              required
              value={form.projectCode}
              onChange={(e) =>
                setForm({ ...form, projectCode: e.target.value.toUpperCase() })
              }
              placeholder="SC-2026-042"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm font-bold text-navy-950 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              Progress / Status Badge *
            </label>
            <input
              type="text"
              required
              value={form.statusLabel}
              onChange={(e) =>
                setForm({ ...form, statusLabel: e.target.value })
              }
              placeholder="Ongoing • 78% Complete"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              Building / Project Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Mr. Nikhik Dhanpale Multi-Tier Villa"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              Location &amp; Specs Subtitle *
            </label>
            <input
              type="text"
              required
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              placeholder="Solapur • 4,800 Sq.Ft. G+2 Bungalow"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              Consultants / Engineers *
            </label>
            <input
              type="text"
              required
              value={form.consultants}
              onChange={(e) =>
                setForm({ ...form, consultants: e.target.value })
              }
              placeholder="Er. Shaiban Patel & Er. Jafar Badeghar"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              Consultant Role Label
            </label>
            <input
              type="text"
              required
              value={form.consultantRole}
              onChange={(e) =>
                setForm({ ...form, consultantRole: e.target.value })
              }
              placeholder="Project Consultants"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              Case Study Button Link *
            </label>
            <input
              type="text"
              required
              value={form.caseStudyHref}
              onChange={(e) =>
                setForm({ ...form, caseStudyHref: e.target.value })
              }
              placeholder="/projects or /projects/slug"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Editable Hero Stats Counter Section */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-navy-950">
                Hero Stats Counter
              </h3>
              <p className="text-[11px] text-slate-500">
                Updates the first metric badge in the homepage Hero stats bar.
              </p>
            </div>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-800">
              STAT CARD #1
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Counter Value *
              </label>
              <input
                type="text"
                required
                value={form.projectsCompletedValue}
                onChange={(e) =>
                  setForm({ ...form, projectsCompletedValue: e.target.value })
                }
                placeholder="30+"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-display text-sm font-extrabold text-navy-950 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Label *
              </label>
              <input
                type="text"
                required
                value={form.projectsCompletedLabel}
                onChange={(e) =>
                  setForm({ ...form, projectsCompletedLabel: e.target.value })
                }
                placeholder="Projects Completed"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Subtitle *
              </label>
              <input
                type="text"
                required
                value={form.projectsCompletedSubtitle}
                onChange={(e) =>
                  setForm({
                    ...form,
                    projectsCompletedSubtitle: e.target.value,
                  })
                }
                placeholder="Across Residential & Commercial"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-display text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
              <span>Reset to Default</span>
            </button>

            {savedAtLabel && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{savedAtLabel}</span>
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-navy-950 shadow-sm hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 transition"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Save Hero Showcase</span>
          </button>
        </div>
      </form>

      {/* Right: Live Hero Showcase Card Preview */}
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-2xl border border-navy-800 bg-obsidian p-6 text-white shadow-architectural-xl">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-400">
                Live Homepage Preview
              </span>
              <h3 className="font-display text-sm font-bold text-white">
                Hero Showcase Card
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              Actual Proportion
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/15 bg-navy-950/90 shadow-architectural-xl">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
              <img
                src={form.imageUrl || DEFAULT_HERO_SHOWCASE.imageUrl}
                alt={form.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />

              {/* High-contrast dark glass status pill */}
              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>{form.statusLabel || "Live Site"}</span>
              </div>

              <div className="absolute bottom-4 left-4 right-4">
                <span className="font-mono text-[11px] font-bold text-amber-400">
                  CODE: {form.projectCode || "SC-2026-042"}
                </span>
                <h4 className="font-display text-lg font-bold leading-snug text-white">
                  {form.title || "Featured Building Title"}
                </h4>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-300">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>{form.subtitle || "Location & Specs"}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-obsidian/90 px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="h-8 w-8 shrink-0 overflow-hidden rounded border border-amber-500/40 bg-black">
                  <img
                    src={COMPANY_INFO.logoPath}
                    alt="Surbhi Crest"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 text-[11px]">
                  <p className="truncate font-semibold text-white">
                    {form.consultants || "Surbhi Engineering Team"}
                  </p>
                  <p className="truncate text-slate-400">
                    {form.consultantRole || "Project Consultants"}
                  </p>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500 px-3 py-1.5 font-display text-xs font-bold text-navy-950">
                <span>Case Study</span>
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </div>

          {/* Live Hero Stats Counter Preview */}
          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Hero Stats Counter Preview
            </p>
            <div className="border-l-2 border-amber-500/70 pl-3.5">
              <div className="font-display text-2xl font-extrabold text-white">
                {form.projectsCompletedValue || "30+"}
              </div>
              <p className="mt-0.5 font-display text-sm font-semibold text-amber-300">
                {form.projectsCompletedLabel || "Projects Completed"}
              </p>
              <p className="text-xs text-slate-400">
                {form.projectsCompletedSubtitle ||
                  "Across Residential & Commercial"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
