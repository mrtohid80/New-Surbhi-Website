"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Camera,
  CheckCircle2,
  ExternalLink,
  HardHat,
  Loader2,
  MapPin,
  Plus,
  Radar,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import type { EngineerDTO, PublicProjectDTO } from "@/lib/data-service";
import {
  MILESTONE_STATUSES,
  PROJECT_CATEGORIES,
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUSES,
} from "@/lib/validations";
import { EngineerSelector } from "@/components/admin/EngineerSelector";

function makeRandomCode(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(10 + Math.random() * 899)
    .toString()
    .padStart(3, "0");
  return `SC-${year}-${num}`;
}

export function LiveTrackingManager({
  projects,
  engineers,
  onProjectsChange,
  onEngineerCreated,
  onEngineerDeleted,
  onNotify,
}: {
  projects: PublicProjectDTO[];
  engineers: EngineerDTO[];
  onProjectsChange: React.Dispatch<React.SetStateAction<PublicProjectDTO[]>>;
  onEngineerCreated: (engineer: EngineerDTO) => void;
  onEngineerDeleted: (engineerId: string) => void;
  onNotify: (msg: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(
    projects.find((p) => p.status === "ONGOING")?.id || projects[0]?.id || ""
  );

  // Create new tracked project state
  const [showNewForm, setShowNewForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newTracked, setNewTracked] = useState({
    projectCode: makeRandomCode(),
    title: "",
    clientName: "",
    location: "Solapur, Maharashtra",
    expectedHandoverDate: "",
    areaSqFt: 3200,
    category: "RESIDENTIAL" as (typeof PROJECT_CATEGORIES)[number],
    isPublicPortfolio: false,
    engineerIds: engineers[0]?.id ? [engineers[0].id] : ([] as string[]),
  });

  // Live update form state for selected project
  const [sliderValue, setSliderValue] = useState<number | null>(null);
  const [savingSlider, setSavingSlider] = useState(false);
  const [autoCalcFromStages, setAutoCalcFromStages] = useState(true);
  const [savingEngineers, setSavingEngineers] = useState(false);

  // Post Live Site Update state (supports multiple photo uploads!)
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateNote, setUpdateNote] = useState("");
  const [updateEngineer, setUpdateEngineer] = useState(
    engineers[0]?.name || "Er. Jafar Badeghar"
  );
  const [updatePhotos, setUpdatePhotos] = useState<string[]>([]);
  const [uploadingUpdatePhotos, setUploadingUpdatePhotos] = useState(false);
  const [postingUpdate, setPostingUpdate] = useState(false);

  const selectedProject =
    projects.find((p) => p.id === selectedId) ?? projects[0] ?? null;

  const effectiveProgress =
    sliderValue !== null ? sliderValue : selectedProject?.progressPercent ?? 0;

  const filteredProjects = projects.filter((p) => {
    if (!search.trim()) return true;
    const needle = search.toLowerCase();
    return `${p.projectCode} ${p.title} ${p.clientName} ${p.location}`
      .toLowerCase()
      .includes(needle);
  });

  const selectProject = (p: PublicProjectDTO) => {
    setSelectedId(p.id);
    setSliderValue(null);
    if (p.engineers.length > 0) {
      setUpdateEngineer(p.engineers[0].name);
    }
  };

  const handleCreateTrackedProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const title =
        newTracked.title.trim() || `${newTracked.clientName.trim()} Site`;
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectCode: newTracked.projectCode.trim().toUpperCase(),
          title,
          clientName: newTracked.clientName.trim(),
          location: newTracked.location.trim(),
          expectedHandoverDate: newTracked.expectedHandoverDate.trim() || null,
          deliveryLabel: newTracked.expectedHandoverDate.trim()
            ? `Expected: ${newTracked.expectedHandoverDate.trim()}`
            : "Ongoing Execution",
          areaSqFt: Number(newTracked.areaSqFt) || 2500,
          category: newTracked.category,
          status: "ONGOING",
          isPublicPortfolio: newTracked.isPublicPortfolio,
          engineerIds: newTracked.engineerIds,
          coverImage: "/images/ongoing.jpg",
          progressPercent: 10,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to create tracked project.");
      }
      onProjectsChange((prev) => [data.project, ...prev]);
      selectProject(data.project);
      setShowNewForm(false);
      setNewTracked({
        projectCode: makeRandomCode(),
        title: "",
        clientName: "",
        location: "Solapur, Maharashtra",
        expectedHandoverDate: "",
        areaSqFt: 3200,
        category: "RESIDENTIAL",
        isPublicPortfolio: false,
        engineerIds: engineers[0]?.id ? [engineers[0].id] : [],
      });
      onNotify(
        `Created tracked site ${data.project.projectCode} for ${data.project.clientName}!`
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Creation failed.");
    } finally {
      setCreating(false);
    }
  };

  const patchSelectedProject = async (
    patch: Record<string, unknown>,
    message: string
  ) => {
    if (!selectedProject) return;
    const res = await fetch(`/api/admin/projects/${selectedProject.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok) {
      onProjectsChange((prev) =>
        prev.map((p) => (p.id === selectedProject.id ? data.project : p))
      );
      setSliderValue(null);
      onNotify(message);
    } else {
      onNotify(data.error || "Failed to update project.");
    }
  };

  const handleSaveProgressSlider = async () => {
    if (!selectedProject || sliderValue === null) return;
    setSavingSlider(true);
    try {
      await patchSelectedProject(
        { progressPercent: sliderValue },
        `Overall progress updated to ${sliderValue}%`
      );
    } finally {
      setSavingSlider(false);
    }
  };

  const handleAutoCalculateProgress = async () => {
    if (!selectedProject?.milestones?.length) return;
    const avg = Math.round(
      selectedProject.milestones.reduce((s, m) => s + m.progressPercent, 0) /
        selectedProject.milestones.length
    );
    setSliderValue(avg);
    await patchSelectedProject(
      { progressPercent: avg },
      `Auto-calculated overall progress: ${avg}%`
    );
  };

  const handleUpdateMilestone = async (
    milestoneId: string,
    patch: {
      status?: (typeof MILESTONE_STATUSES)[number];
      progressPercent?: number;
      notes?: string;
      photos?: string[];
    }
  ) => {
    if (!selectedProject) return;
    const res = await fetch(`/api/admin/milestones/${milestoneId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...patch,
        recalculateProgress: autoCalcFromStages,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      const updatedMilestones = (selectedProject.milestones || []).map((m) =>
        m.id === milestoneId ? data.milestone : m
      );
      const nextProgress =
        typeof data.projectProgressPercent === "number"
          ? data.projectProgressPercent
          : selectedProject.progressPercent;
      const updatedProject: PublicProjectDTO = {
        ...selectedProject,
        milestones: updatedMilestones,
        progressPercent: nextProgress,
      };
      onProjectsChange((prev) =>
        prev.map((p) => (p.id === updatedProject.id ? updatedProject : p))
      );
      setSliderValue(null);
      onNotify(`Stage "${data.milestone.stageKey}" updated.`);
    }
  };

  const handleUploadStagePhoto = async (
    milestoneId: string,
    existingPhotos: string[],
    file: File
  ) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      await handleUpdateMilestone(milestoneId, {
        photos: [...existingPhotos, data.url],
      });
    } else {
      onNotify(data.error || "Stage photo upload failed.");
    }
  };

  const handleUploadSiteUpdatePhotos = async (files: FileList) => {
    setUploadingUpdatePhotos(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to upload photo.");
        }
        if (data.url) uploaded.push(data.url);
      }
      if (uploaded.length > 0) {
        setUpdatePhotos((prev) => [...prev, ...uploaded]);
        onNotify(`Uploaded ${uploaded.length} site photo(s).`);
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Photo upload failed.");
    } finally {
      setUploadingUpdatePhotos(false);
    }
  };

  const handlePublishSiteUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !updateNote.trim()) return;
    setPostingUpdate(true);
    try {
      const res = await fetch(
        `/api/admin/projects/${selectedProject.id}/updates`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: updateTitle.trim() || undefined,
            summary: updateNote.trim(),
            engineerName: updateEngineer.trim() || "Er. Jafar Badeghar",
            photoUrls: updatePhotos,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to publish site update.");
      }
      const updatedProject: PublicProjectDTO = {
        ...selectedProject,
        siteUpdates: [data.update, ...(selectedProject.siteUpdates || [])],
      };
      onProjectsChange((prev) =>
        prev.map((p) => (p.id === updatedProject.id ? updatedProject : p))
      );
      setUpdateTitle("");
      setUpdateNote("");
      setUpdatePhotos([]);
      onNotify("Live site update published to /track!");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Could not publish update.");
    } finally {
      setPostingUpdate(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h2 className="font-display text-lg font-bold text-navy-950">
            Live Site Progress &amp; Milestone Control
          </h2>
          <p className="text-xs text-slate-500">
            Create client tracking codes, toggle 5-stage progress, adjust overall
            completion %, and upload live site photos from phone or desktop.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewForm((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 font-display text-xs font-bold text-navy-950 hover:bg-amber-400 transition"
        >
          {showNewForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>
            {showNewForm ? "Close Form" : "New Tracked Client Project"}
          </span>
        </button>
      </div>

      {/* Create New Tracked Project Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateTrackedProject}
          className="rounded-2xl border border-amber-300 bg-white p-6 shadow-architectural space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="font-display text-base font-bold text-navy-950">
              Create New Tracked Project &amp; Generate Code
            </h3>
            <button
              type="button"
              onClick={() =>
                setNewTracked({ ...newTracked, projectCode: makeRandomCode() })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5 text-amber-600" />
              <span>Regenerate Code</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Project Tracking Code *
              </label>
              <input
                type="text"
                required
                value={newTracked.projectCode}
                onChange={(e) =>
                  setNewTracked({
                    ...newTracked,
                    projectCode: e.target.value.toUpperCase(),
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm font-bold text-navy-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Client Name *
              </label>
              <input
                type="text"
                required
                value={newTracked.clientName}
                onChange={(e) =>
                  setNewTracked({ ...newTracked, clientName: e.target.value })
                }
                placeholder="e.g. Mr. Rajesh Patil"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={newTracked.title}
                onChange={(e) =>
                  setNewTracked({ ...newTracked, title: e.target.value })
                }
                placeholder="e.g. Patil G+1 Residence"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Site Address / Location *
              </label>
              <input
                type="text"
                required
                value={newTracked.location}
                onChange={(e) =>
                  setNewTracked({ ...newTracked, location: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Expected Handover Date
              </label>
              <input
                type="date"
                value={newTracked.expectedHandoverDate}
                onChange={(e) =>
                  setNewTracked({
                    ...newTracked,
                    expectedHandoverDate: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Category
                </label>
                <select
                  value={newTracked.category}
                  onChange={(e) =>
                    setNewTracked({
                      ...newTracked,
                      category: e.target
                        .value as (typeof PROJECT_CATEGORIES)[number],
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                >
                  {PROJECT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {PROJECT_CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Area (Sq.Ft.)
                </label>
                <input
                  type="number"
                  min={100}
                  required
                  value={newTracked.areaSqFt}
                  onChange={(e) =>
                    setNewTracked({
                      ...newTracked,
                      areaSqFt: Number(e.target.value) || 1000,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 font-mono text-xs font-bold"
                />
              </div>
            </div>
          </div>

          <EngineerSelector
            engineers={engineers}
            selectedIds={newTracked.engineerIds}
            onChange={(ids) =>
              setNewTracked({ ...newTracked, engineerIds: ids })
            }
            onEngineerCreated={onEngineerCreated}
            onEngineerDeleted={onEngineerDeleted}
            onNotify={onNotify}
            label="Assign Handling Engineers:"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={newTracked.isPublicPortfolio}
                onChange={(e) =>
                  setNewTracked({
                    ...newTracked,
                    isPublicPortfolio: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-amber-500"
              />
              <span>
                Also show in Public Gallery (leave unchecked for private
                client-only tracking)
              </span>
            </label>

            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 font-display text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-60"
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
              ) : (
                <Radar className="h-4 w-4 text-amber-400" />
              )}
              <span>Create Tracked Site &amp; 5 Stages</span>
            </button>
          </div>
        </form>
      )}

      {/* Main Split: Project Selector + Live Site Control Console */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Tracked Projects */}
        <div className="lg:col-span-4 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code (SC-2026-...), client..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="max-h-[680px] space-y-2.5 overflow-y-auto pr-1">
            {filteredProjects.map((p) => {
              const active = selectedProject?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectProject(p)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-amber-500 bg-obsidian text-white shadow-architectural"
                      : "border-slate-200 bg-white text-navy-950 hover:border-amber-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                        active
                          ? "bg-amber-400 text-navy-950"
                          : "bg-navy-900 text-amber-400"
                      }`}
                    >
                      {p.projectCode}
                    </span>
                    <span
                      className={`font-mono text-xs font-bold ${
                        active ? "text-amber-300" : "text-slate-500"
                      }`}
                    >
                      {p.progressPercent}%
                    </span>
                  </div>
                  <p className="mt-2 font-display text-sm font-bold line-clamp-1">
                    {p.title}
                  </p>
                  <p
                    className={`mt-0.5 text-xs truncate ${
                      active ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {p.clientName} &bull; {p.location}
                  </p>
                  <div
                    className={`mt-2.5 h-1.5 w-full overflow-hidden rounded-full ${
                      active ? "bg-white/15" : "bg-slate-100"
                    }`}
                  >
                    <div
                      style={{ width: `${p.progressPercent}%` }}
                      className="h-full rounded-full bg-amber-400 transition-all"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Site Control Console */}
        <div className="lg:col-span-8">
          {!selectedProject ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Select or create a tracked project to manage stages and site
              updates.
            </div>
          ) : (
            <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-architectural sm:p-7">
              {/* Project Overview Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-navy-900 px-3 py-1 font-mono text-xs font-bold text-amber-400">
                      {selectedProject.projectCode}
                    </span>
                    <select
                      value={selectedProject.status}
                      onChange={(e) =>
                        patchSelectedProject(
                          {
                            status: e.target.value as (typeof PROJECT_STATUSES)[number],
                          },
                          `Status updated to ${e.target.value}`
                        )
                      }
                      className="rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-xs font-bold text-navy-950"
                    >
                      {PROJECT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold text-navy-950">
                    {selectedProject.title}
                  </h3>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>Client: {selectedProject.clientName}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-amber-600" />
                      {selectedProject.location}
                    </span>
                    {selectedProject.expectedHandoverDate && (
                      <span className="inline-flex items-center gap-1 font-mono text-navy-900">
                        <Calendar className="h-3.5 w-3.5 text-amber-600" />
                        Handover: {selectedProject.expectedHandoverDate}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={`/track?code=${encodeURIComponent(
                    selectedProject.projectCode
                  )}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-navy-900 px-3.5 py-2 font-display text-xs font-bold text-navy-900 hover:bg-navy-900 hover:text-white transition"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open Client /track View</span>
                </Link>
              </div>

              {/* Overall Completion % Slider */}
              <div className="rounded-2xl border border-amber-300/70 bg-gradient-to-br from-amber-50/70 to-white p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-display text-xs font-bold uppercase tracking-wider text-navy-950">
                      Overall Completion Percentage
                    </span>
                    <p className="text-[11px] text-slate-500">
                      Drag the slider directly or auto-calculate from the 5
                      stages below.
                    </p>
                  </div>
                  <span className="font-mono text-2xl font-extrabold text-amber-600">
                    {effectiveProgress}%
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={effectiveProgress}
                  onChange={(e) => setSliderValue(Number(e.target.value))}
                  className="h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-amber-500"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={autoCalcFromStages}
                      onChange={(e) => setAutoCalcFromStages(e.target.checked)}
                      className="h-4 w-4 accent-amber-500"
                    />
                    <span>Auto-recalculate when toggling stages</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoCalculateProgress}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-navy-950 hover:bg-slate-50"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                      <span>Auto-Calculate from Stages</span>
                    </button>
                    {sliderValue !== null &&
                      sliderValue !== selectedProject.progressPercent && (
                        <button
                          type="button"
                          onClick={handleSaveProgressSlider}
                          disabled={savingSlider}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-navy-800"
                        >
                          {savingSlider ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Save className="h-3.5 w-3.5 text-amber-400" />
                          )}
                          <span>Save {sliderValue}%</span>
                        </button>
                      )}
                  </div>
                </div>
              </div>

              {/* Assigned Engineers for this Tracked Project */}
              <div className="space-y-2">
                <EngineerSelector
                  engineers={engineers}
                  selectedIds={selectedProject.engineers.map((e) => e.id)}
                  onChange={async (nextIds) => {
                    setSavingEngineers(true);
                    try {
                      await patchSelectedProject(
                        { engineerIds: nextIds },
                        "Handling engineers updated."
                      );
                    } finally {
                      setSavingEngineers(false);
                    }
                  }}
                  onEngineerCreated={onEngineerCreated}
                  onEngineerDeleted={onEngineerDeleted}
                  onNotify={onNotify}
                  label={
                    savingEngineers
                      ? "Saving Handling Engineers..."
                      : "Handling Engineers (auto-saves on toggle):"
                  }
                />
              </div>

              {/* One-Click 5-Stage Milestones */}
              <div className="space-y-3">
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-navy-950">
                  5-Stage Progress Controls
                </h4>
                {(selectedProject.milestones || []).map((ms) => (
                  <div
                    key={ms.id}
                    className="rounded-xl border border-slate-200 bg-surface-muted p-4 space-y-3"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700">
                          Stage 0{ms.orderIndex} &bull; {ms.stageKey}
                        </span>
                        <p className="font-display text-sm font-bold text-navy-950">
                          {ms.title}
                        </p>
                      </div>

                      {/* One-click Status Pills */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {MILESTONE_STATUSES.map((st) => {
                          const active = ms.status === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() =>
                                handleUpdateMilestone(ms.id, {
                                  status: st,
                                  progressPercent:
                                    st === "COMPLETED"
                                      ? 100
                                      : st === "PENDING"
                                      ? 0
                                      : ms.progressPercent > 0 &&
                                        ms.progressPercent < 100
                                      ? ms.progressPercent
                                      : 50,
                                })
                              }
                              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                                active
                                  ? st === "COMPLETED"
                                    ? "bg-emerald-600 text-white shadow-sm"
                                    : st === "IN_PROGRESS"
                                    ? "bg-amber-500 text-navy-950 shadow-sm"
                                    : "bg-navy-900 text-white shadow-sm"
                                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              {st === "IN_PROGRESS"
                                ? "In Progress"
                                : st.charAt(0) + st.slice(1).toLowerCase()}
                            </button>
                          );
                        })}

                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-navy-900 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-navy-800">
                          <Camera className="h-3.5 w-3.5 text-amber-400" />
                          <span>+ Photo</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleUploadStagePhoto(ms.id, ms.photos, file);
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <input
                      key={`${ms.id}-${ms.notes || ""}`}
                      type="text"
                      defaultValue={ms.notes || ""}
                      placeholder="Stage inspection notes (save on blur)..."
                      onBlur={(e) => {
                        if (e.target.value !== (ms.notes || "")) {
                          handleUpdateMilestone(ms.id, {
                            notes: e.target.value,
                          });
                        }
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              {/* Post Live Site Update (Multi-Photo Upload + Status Note) */}
              <form
                onSubmit={handlePublishSiteUpdate}
                className="rounded-2xl border border-navy-900/15 bg-slate-50 p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-base font-bold text-navy-950">
                      Post Live Site Update
                    </h4>
                    <p className="text-xs text-slate-500">
                      Upload site progress photo(s) and a short note — clients
                      see it immediately on /track.
                    </p>
                  </div>
                  <HardHat className="h-5 w-5 text-amber-600" />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy-900">
                      Update Headline (optional)
                    </label>
                    <input
                      type="text"
                      value={updateTitle}
                      onChange={(e) => setUpdateTitle(e.target.value)}
                      placeholder="e.g. First Floor Slab Casting"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy-900">
                      Reporting Engineer
                    </label>
                    <select
                      value={updateEngineer}
                      onChange={(e) => setUpdateEngineer(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-950"
                    >
                      {engineers.map((eng) => (
                        <option key={eng.id} value={eng.name}>
                          {eng.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Site Status Note *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={updateNote}
                    onChange={(e) => setUpdateNote(e.target.value)}
                    placeholder="e.g. First floor slab casting completed cleanly with M25 RMC batching..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>

                {/* Multi-photo upload area */}
                <div className="space-y-2">
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-600 hover:border-amber-500 hover:bg-amber-50/40 transition">
                    {uploadingUpdatePhotos ? (
                      <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                    ) : (
                      <UploadCloud className="h-4 w-4 text-amber-600" />
                    )}
                    <span>
                      {uploadingUpdatePhotos
                        ? "Uploading site photos..."
                        : "Upload Site Progress Photo(s) — JPG, PNG, WEBP"}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          handleUploadSiteUpdatePhotos(e.target.files);
                          e.target.value = "";
                        }
                      }}
                    />
                  </label>

                  {updatePhotos.length > 0 && (
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      {updatePhotos.map((url, idx) => (
                        <div
                          key={`${url}-${idx}`}
                          className="relative h-16 w-24 overflow-hidden rounded-lg border border-slate-300 bg-black"
                        >
                          <img
                            src={url}
                            alt={`Uploaded site preview ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setUpdatePhotos((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label="Remove photo"
                            className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-white hover:bg-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={postingUpdate || uploadingUpdatePhotos}
                    className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 font-display text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-60 transition"
                  >
                    {postingUpdate ? (
                      <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-amber-400" />
                    )}
                    <span>Publish Live Site Update</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
