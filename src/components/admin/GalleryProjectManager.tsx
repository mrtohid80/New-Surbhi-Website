"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  HardHat,
  ImagePlus,
  Loader2,
  MapPin,
  Plus,
  Ruler,
  Search,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import type { EngineerDTO, PublicProjectDTO } from "@/lib/data-service";
import {
  PROJECT_CATEGORIES,
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUSES,
} from "@/lib/validations";
import { EngineerSelector } from "@/components/admin/EngineerSelector";

interface GalleryFormState {
  title: string;
  location: string;
  areaSqFt: number;
  category: (typeof PROJECT_CATEGORIES)[number];
  status: (typeof PROJECT_STATUSES)[number];
  description: string;
  imageUrl: string;
  featured: boolean;
  isPublicPortfolio: boolean;
  engineerIds: string[];
}

function createEmptyForm(defaultEngineerIds: string[] = []): GalleryFormState {
  return {
    title: "",
    location: "Solapur, Maharashtra",
    areaSqFt: 2500,
    category: "RESIDENTIAL",
    status: "COMPLETED",
    description: "",
    imageUrl: "",
    featured: false,
    isPublicPortfolio: true,
    engineerIds: defaultEngineerIds,
  };
}

export function GalleryProjectManager({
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
  const [form, setForm] = useState<GalleryFormState>(() =>
    createEmptyForm(engineers[0]?.id ? [engineers[0].id] : [])
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Filter & Edit existing state
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<GalleryFormState | null>(null);
  const [uploadingEditImage, setUploadingEditImage] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const uploadImageFile = async (file: File, target: "create" | "edit") => {
    setUploadError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setUploadError("Only JPG, PNG, and WEBP image files are supported.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Maximum image size is 10 MB.");
      return;
    }

    if (target === "create") setUploadingImage(true);
    else setUploadingEditImage(true);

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
      const url: string = data.url || data.asset?.url;
      if (!url) throw new Error("Upload succeeded without an image URL.");

      if (target === "create") {
        setForm((prev) => ({ ...prev, imageUrl: url }));
      } else {
        setEditForm((prev) => (prev ? { ...prev, imageUrl: url } : prev));
      }
      onNotify("Photo uploaded and ready to publish.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Photo upload failed.";
      setUploadError(msg);
      onNotify(msg);
    } finally {
      if (target === "create") setUploadingImage(false);
      else setUploadingEditImage(false);
    }
  };

  const handlePublishPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);

    if (!form.imageUrl.trim()) {
      setUploadError("Please upload a photo or paste a direct image URL.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          location: form.location.trim() || "Solapur, Maharashtra",
          areaSqFt: Number(form.areaSqFt) || 1500,
          category: form.category,
          status: form.status,
          description: form.description.trim() || undefined,
          coverImage: form.imageUrl.trim(),
          imageUrl: form.imageUrl.trim(),
          galleryImages: [form.imageUrl.trim()],
          featured: form.featured,
          isPublicPortfolio: form.isPublicPortfolio,
          engineerIds: form.engineerIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to publish gallery photo.");
      }
      onProjectsChange((prev) => [data.project, ...prev]);
      setForm(createEmptyForm(form.engineerIds));
      onNotify(`Published "${data.project.title}" to Gallery!`);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not publish photo."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = (proj: PublicProjectDTO) => {
    setEditingId(proj.id);
    setEditForm({
      title: proj.title,
      location: proj.location,
      areaSqFt: proj.areaSqFt,
      category: proj.category,
      status: proj.status,
      description: proj.description,
      imageUrl: proj.coverImage,
      featured: proj.featured,
      isPublicPortfolio: proj.isPublicPortfolio,
      engineerIds: proj.engineers.map((e) => e.id),
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editForm) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/projects/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editForm.title.trim(),
          location: editForm.location.trim(),
          areaSqFt: Number(editForm.areaSqFt) || 1000,
          category: editForm.category,
          status: editForm.status,
          description: editForm.description.trim(),
          coverImage: editForm.imageUrl.trim(),
          imageUrl: editForm.imageUrl.trim(),
          featured: editForm.featured,
          isPublicPortfolio: editForm.isPublicPortfolio,
          engineerIds: editForm.engineerIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update project.");
      onProjectsChange((prev) =>
        prev.map((p) => (p.id === editingId ? data.project : p))
      );
      setEditingId(null);
      setEditForm(null);
      onNotify("Gallery item updated.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleQuickPatch = async (
    proj: PublicProjectDTO,
    patch: Record<string, unknown>,
    successMsg: string
  ) => {
    const res = await fetch(`/api/admin/projects/${proj.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok) {
      onProjectsChange((prev) =>
        prev.map((p) => (p.id === proj.id ? data.project : p))
      );
      onNotify(successMsg);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this gallery project and its milestones permanently?")) {
      return;
    }
    const res = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      onProjectsChange((prev) => prev.filter((p) => p.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setEditForm(null);
      }
      onNotify("Gallery entry deleted.");
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (categoryFilter !== "ALL" && p.category !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const needle = searchQuery.toLowerCase();
      const engNames = p.engineers.map((e) => e.name).join(" ");
      const hay = `${p.title} ${p.location} ${p.projectCode} ${p.consultants} ${engNames}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  return (
    <div className="mt-6 space-y-8">
      {/* 1. Fast (<30s) Gallery Photo Uploader */}
      <form
        onSubmit={handlePublishPhoto}
        className="rounded-2xl border border-amber-300/80 bg-white p-5 shadow-architectural sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
              <ImagePlus className="h-3 w-3" />
              No-Code Gallery Publisher
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-navy-950">
              Upload New Gallery Photo
            </h2>
            <p className="text-xs text-slate-500">
              Drop a photo, tag construction details &amp; engineers, and publish
              live in under 30 seconds — zero git push needed.
            </p>
          </div>
        </div>

        {uploadError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          >
            {uploadError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Drag & Drop Upload + Preview + URL Fallback */}
          <div className="lg:col-span-5 space-y-3">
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
                if (file) uploadImageFile(file, "create");
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`relative flex min-h-[220px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-4 text-center transition ${
                isDragging
                  ? "border-amber-500 bg-amber-50"
                  : form.imageUrl
                  ? "border-emerald-400 bg-obsidian"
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
                  if (file) uploadImageFile(file, "create");
                  e.target.value = "";
                }}
              />

              {uploadingImage ? (
                <div className="flex flex-col items-center gap-2 text-navy-900">
                  <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
                  <p className="font-display text-xs font-bold">
                    Uploading photo...
                  </p>
                </div>
              ) : form.imageUrl ? (
                <>
                  <img
                    src={form.imageUrl}
                    alt="Live upload preview"
                    className="h-52 w-full rounded-xl object-cover"
                  />
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-navy-950 shadow">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Preview Ready • Click or drop to replace
                  </span>
                </>
              ) : (
                <div className="space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                    <UploadCloud className="h-6 w-6" />
                  </div>
                  <p className="font-display text-sm font-bold text-navy-950">
                    Drag &amp; drop photo here
                  </p>
                  <p className="text-xs text-slate-500">
                    or click to browse &bull; JPG, PNG, WEBP (max 10 MB)
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Or Direct Image URL Fallback
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                  placeholder="https://... or /images/ongoing.jpg"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
                />
                {form.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, imageUrl: "" })}
                    aria-label="Clear image"
                    className="rounded-lg border border-slate-200 px-2.5 text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Project / Photo Metadata + Engineer Checkboxes */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Project / Photo Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Mr. Kulkarni Modern Duplex Elevation"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Location *
                </label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  placeholder="Solapur, Maharashtra"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Built-Up Area (Sq. Ft.) *
                </label>
                <input
                  type="number"
                  required
                  min={100}
                  max={5000000}
                  value={form.areaSqFt}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      areaSqFt: Number(e.target.value) || 0,
                    })
                  }
                  placeholder="3200"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Type of Construction *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target
                        .value as (typeof PROJECT_CATEGORIES)[number],
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-navy-950 focus:border-amber-500 focus:outline-none"
                >
                  {PROJECT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {PROJECT_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Status *
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target
                        .value as (typeof PROJECT_STATUSES)[number],
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-navy-950 focus:border-amber-500 focus:outline-none"
                >
                  {PROJECT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.charAt(0) + st.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <EngineerSelector
              engineers={engineers}
              selectedIds={form.engineerIds}
              onChange={(ids) => setForm({ ...form, engineerIds: ids })}
              onEngineerCreated={onEngineerCreated}
              onEngineerDeleted={onEngineerDeleted}
              onNotify={onNotify}
            />

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Short Description (optional)
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Optional highlight notes (auto-generated if left blank)..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-navy-900">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-amber-500"
                  />
                  <span>Featured on Homepage</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isPublicPortfolio}
                    onChange={(e) =>
                      setForm({ ...form, isPublicPortfolio: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-amber-500"
                  />
                  <span>Public Gallery</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting || uploadingImage}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-navy-950 shadow-sm hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 transition"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                <span>Publish to Live Gallery</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Dedicated Engineers Section (Add + Delete) */}
      <EngineerSelector
        selectable={false}
        engineers={engineers}
        onEngineerCreated={onEngineerCreated}
        onEngineerDeleted={onEngineerDeleted}
        onNotify={onNotify}
        label="Engineering Team Directory"
      />

      {/* 2. Edit Gallery Modal / Drawer */}
      {editingId && editForm && (
        <form
          onSubmit={handleSaveEdit}
          className="rounded-2xl border-2 border-navy-900 bg-white p-6 shadow-architectural-xl space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display text-lg font-bold text-navy-950">
              Edit Gallery &amp; Project Details
            </h3>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setEditForm(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              <span>Close</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Title
              </label>
              <input
                type="text"
                required
                value={editForm.title}
                onChange={(e) =>
                  setEditForm({ ...editForm, title: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Location
              </label>
              <input
                type="text"
                required
                value={editForm.location}
                onChange={(e) =>
                  setEditForm({ ...editForm, location: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Area (Sq. Ft.)
              </label>
              <input
                type="number"
                required
                min={100}
                value={editForm.areaSqFt}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    areaSqFt: Number(e.target.value) || 1000,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Type of Construction
              </label>
              <select
                value={editForm.category}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    category: e.target
                      .value as (typeof PROJECT_CATEGORIES)[number],
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {PROJECT_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Status
              </label>
              <select
                value={editForm.status}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    status: e.target.value as (typeof PROJECT_STATUSES)[number],
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {PROJECT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 items-center">
            <div className="sm:col-span-8">
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                Photo URL (or replace via upload)
              </label>
              <input
                type="text"
                required
                value={editForm.imageUrl}
                onChange={(e) =>
                  setEditForm({ ...editForm, imageUrl: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-4 pt-5">
              <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-navy-950 hover:bg-slate-100">
                {uploadingEditImage ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="h-3.5 w-3.5 text-amber-600" />
                )}
                <span>Upload Replacement Photo</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadImageFile(file, "edit");
                  }}
                />
              </label>
            </div>
          </div>

          <EngineerSelector
            engineers={engineers}
            selectedIds={editForm.engineerIds}
            onChange={(ids) => setEditForm({ ...editForm, engineerIds: ids })}
            onEngineerCreated={onEngineerCreated}
            onEngineerDeleted={onEngineerDeleted}
            onNotify={onNotify}
          />

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              Description
            </label>
            <textarea
              rows={2}
              value={editForm.description}
              onChange={(e) =>
                setEditForm({ ...editForm, description: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-4 text-xs font-semibold">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={editForm.featured}
                  onChange={(e) =>
                    setEditForm({ ...editForm, featured: e.target.checked })
                  }
                  className="h-4 w-4 accent-amber-500"
                />
                <span>Featured</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={editForm.isPublicPortfolio}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      isPublicPortfolio: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-amber-500"
                />
                <span>Public Gallery Visible</span>
              </label>
            </div>
            <button
              type="submit"
              disabled={savingEdit}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 font-display text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-60"
            >
              {savingEdit && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      )}

      {/* 3. Existing Gallery & Projects Management */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gallery photos by title, engineer, location..."
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-950"
            >
              <option value="ALL">All Types</option>
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {PROJECT_CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </div>

          <span className="font-mono text-xs text-slate-500">
            {filteredProjects.length} gallery item
            {filteredProjects.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((p) => {
            const engineerNames =
              p.engineers.length > 0
                ? p.engineers.map((e) => e.name).join(", ")
                : p.consultants;

            return (
              <div
                key={p.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full bg-obsidian">
                    <img
                      src={p.coverImage}
                      alt={p.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-obsidian/85 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                        {PROJECT_CATEGORY_LABELS[p.category] || p.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          p.status === "ONGOING"
                            ? "bg-amber-400 text-navy-950"
                            : p.status === "UPCOMING"
                            ? "bg-sky-500 text-white"
                            : "bg-emerald-500 text-white"
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <span className="absolute bottom-2 left-2.5 rounded bg-obsidian/80 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                      {p.projectCode}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <h3 className="font-display text-base font-bold text-navy-950 line-clamp-1">
                      {p.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-amber-600" />
                        {p.location}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-navy-900">
                        <Ruler className="h-3.5 w-3.5 text-amber-600" />
                        {p.areaSqFt.toLocaleString("en-IN")} Sq.Ft.
                      </span>
                    </div>

                    <p className="flex items-start gap-1.5 rounded-lg bg-surface-muted px-2.5 py-2 text-[11px] text-slate-700">
                      <HardHat className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>
                        <strong>Handled by:</strong> {engineerNames}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickPatch(
                          p,
                          { featured: !p.featured },
                          p.featured
                            ? "Removed from Featured."
                            : "Marked as Featured!"
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                        p.featured
                          ? "bg-amber-100 text-amber-900"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      <Star
                        className={`h-3 w-3 ${
                          p.featured ? "fill-amber-500 text-amber-500" : ""
                        }`}
                      />
                      <span>{p.featured ? "Featured" : "Feature"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleQuickPatch(
                          p,
                          { isPublicPortfolio: !p.isPublicPortfolio },
                          p.isPublicPortfolio
                            ? "Hidden from Public Gallery."
                            : "Published to Public Gallery!"
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                        p.isPublicPortfolio
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {p.isPublicPortfolio ? (
                        <Eye className="h-3 w-3" />
                      ) : (
                        <EyeOff className="h-3 w-3" />
                      )}
                      <span>{p.isPublicPortfolio ? "Public" : "Private"}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {p.isPublicPortfolio && (
                      <Link
                        href={`/projects/${p.slug}`}
                        title="View Public Page"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:text-navy-950"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => startEditing(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-navy-900 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      aria-label={`Delete ${p.title}`}
                      className="rounded-lg border border-red-100 p-1.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
