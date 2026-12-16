"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  Briefcase,
  Building2,
  CheckCircle2,
  Cloud,
  Download,
  ExternalLink,
  FileText,
  ImagePlus,
  LayoutTemplate,
  Loader2,
  LogOut,
  MessageSquareQuote,
  Radar,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type {
  AdminUserDTO,
  EngineerDTO,
  HeroShowcaseDTO,
  PublicProjectDTO,
  TestimonialDTO,
} from "@/lib/data-service";
import type { DevApplicationRecord, DevQuoteRecord } from "@/lib/dev-store";
import type { StorageConfigurationStatus } from "@/lib/storage";
import {
  APPLICATION_STATUSES,
  formatInrCurrency,
  QUOTE_STATUSES,
} from "@/lib/validations";
import { AdminUsersManager } from "@/components/admin/AdminUsersManager";
import { GalleryProjectManager } from "@/components/admin/GalleryProjectManager";
import { HeroShowcaseManager } from "@/components/admin/HeroShowcaseManager";
import { LiveTrackingManager } from "@/components/admin/LiveTrackingManager";

type AdminTab =
  | "GALLERY"
  | "TRACKING"
  | "HERO"
  | "ADMIN_USERS"
  | "QUOTES"
  | "TESTIMONIALS"
  | "APPLICATIONS";

export function AdminDashboardClient({
  adminName,
  adminUsername,
  currentAdminId,
  initialQuotes,
  initialProjects,
  initialEngineers,
  initialAdminUsers,
  initialTestimonials,
  initialApplications,
  initialHeroShowcase,
  storageStatus,
}: {
  adminName: string;
  adminUsername: string;
  currentAdminId: string;
  initialQuotes: DevQuoteRecord[];
  initialProjects: PublicProjectDTO[];
  initialEngineers: EngineerDTO[];
  initialAdminUsers: AdminUserDTO[];
  initialTestimonials: TestimonialDTO[];
  initialApplications: DevApplicationRecord[];
  initialHeroShowcase: HeroShowcaseDTO;
  storageStatus: StorageConfigurationStatus;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("GALLERY");
  const [toast, setToast] = useState<string | null>(null);
  const [currentDisplayName, setCurrentDisplayName] = useState(adminName);
  const [currentDisplayUsername, setCurrentDisplayUsername] =
    useState(adminUsername);

  // Shared Projects, Engineers & Admin Users state across tabs
  const [projects, setProjects] = useState<PublicProjectDTO[]>(initialProjects);
  const [engineers, setEngineers] = useState<EngineerDTO[]>(initialEngineers);
  const [adminUsers, setAdminUsers] =
    useState<AdminUserDTO[]>(initialAdminUsers);
  const [heroShowcase, setHeroShowcase] =
    useState<HeroShowcaseDTO>(initialHeroShowcase);

  // Quotes state
  const [quotes, setQuotes] = useState<DevQuoteRecord[]>(initialQuotes);
  const [quoteStatusFilter, setQuoteStatusFilter] = useState("ALL");
  const [quoteQuery, setQuoteQuery] = useState("");
  const [savingQuoteId, setSavingQuoteId] = useState<string | null>(null);

  // Testimonials state
  const [testimonials, setTestimonials] =
    useState<TestimonialDTO[]>(initialTestimonials);
  const [newTestimonial, setNewTestimonial] = useState({
    clientName: "",
    designation: "",
    company: "",
    projectRef: "",
    rating: 5,
    quote: "",
  });

  // Applications state
  const [applications, setApplications] =
    useState<DevApplicationRecord[]>(initialApplications);
  const [appTypeFilter, setAppTypeFilter] = useState("ALL");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleEngineerCreated = (created: EngineerDTO) => {
    setEngineers((prev) => [...prev, created]);
  };

  const handleEngineerDeleted = (deletedId: string) => {
    setEngineers((prev) => prev.filter((e) => e.id !== deletedId));
    setProjects((prev) =>
      prev.map((p) => ({
        ...p,
        engineers: p.engineers.filter((e) => e.id !== deletedId),
      }))
    );
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const filteredQuotes = quotes.filter((q) => {
    if (quoteStatusFilter !== "ALL" && q.status !== quoteStatusFilter) {
      return false;
    }
    if (quoteQuery.trim()) {
      const needle = quoteQuery.toLowerCase();
      const hay = `${q.referenceCode} ${q.fullName} ${q.email} ${q.phone} ${q.city} ${q.serviceType}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  const handleUpdateQuote = async (
    id: string,
    patch: { status?: string; adminNotes?: string }
  ) => {
    setSavingQuoteId(id);
    try {
      const res = await fetch(`/api/admin/quotes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setQuotes((prev) => prev.map((q) => (q.id === id ? data.quote : q)));
      notify("Quote lead updated.");
    } catch {
      notify("Failed to update quote lead.");
    } finally {
      setSavingQuoteId(null);
    }
  };

  const handleCreateTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newTestimonial,
        featured: true,
        orderIndex: testimonials.length + 1,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setTestimonials((prev) => [...prev, data.testimonial]);
      setNewTestimonial({
        clientName: "",
        designation: "",
        company: "",
        projectRef: "",
        rating: 5,
        quote: "",
      });
      notify("Testimonial added.");
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    const res = await fetch(`/api/admin/testimonials/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      notify("Testimonial deleted.");
    }
  };

  const handleUpdateApplication = async (
    id: string,
    patch: { status?: string; adminNotes?: string }
  ) => {
    const res = await fetch(`/api/admin/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok) {
      setApplications((prev) =>
        prev.map((a) => (a.id === id ? data.application : a))
      );
      notify("Application updated.");
    }
  };

  const filteredApps = applications.filter(
    (a) => appTypeFilter === "ALL" || a.type === appTypeFilter
  );

  const exportCsvHref = `/api/admin/quotes/export?status=${encodeURIComponent(
    quoteStatusFilter
  )}&q=${encodeURIComponent(quoteQuery)}`;

  return (
    <div className="min-h-screen bg-surface-muted pb-20">
      {/* Admin Header */}
      <div className="border-b border-white/10 bg-obsidian text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-amber-400">
              Surbhi Constructions • No-Code Site &amp; Gallery CMS
            </span>
            <h1 className="mt-1 font-display text-2xl font-bold">
              Admin Command Dashboard
            </h1>
            <p className="text-xs text-slate-400">
              Signed in as {currentDisplayName} (@{currentDisplayUsername})
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5 text-amber-400" />
              <span>Public Gallery</span>
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              <Radar className="h-3.5 w-3.5 text-amber-400" />
              <span>Public Tracker</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-500/20 px-3.5 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/30"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-7 sm:px-6">
        {/* Cloud Storage Banner */}
        {!storageStatus.cloudConfigured ? (
          <div
            role="status"
            className={`mb-5 flex items-start gap-3 rounded-2xl border p-4 text-xs shadow-sm ${
              storageStatus.isVercelProduction || storageStatus.isProduction
                ? "border-amber-300 bg-amber-50 text-amber-950"
                : "border-sky-200 bg-sky-50 text-sky-950"
            }`}
          >
            {storageStatus.isVercelProduction || storageStatus.isProduction ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <Cloud className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            )}
            <div className="space-y-1">
              <p className="font-display font-bold">
                {storageStatus.isVercelProduction || storageStatus.isProduction
                  ? "Cloud Image Storage Not Configured for Production"
                  : "Local File Storage Active (Development Mode)"}
              </p>
              <p className="leading-relaxed opacity-90">
                {storageStatus.isVercelProduction || storageStatus.isProduction
                  ? "Vercel's serverless filesystem is read-only. Configure Cloudinary (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET), Supabase Storage (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY), or Vercel Blob (BLOB_READ_WRITE_TOKEN) in your Vercel Environment Variables for persistent photo uploads—or use the Direct Image URL fallback."
                  : "Uploaded photos currently save to public/uploads/ locally. Before deploying to Vercel, set Cloudinary, Supabase Storage, or BLOB_READ_WRITE_TOKEN env vars so uploads persist across serverless deployments."}
              </p>
            </div>
          </div>
        ) : (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
            <Cloud className="h-4 w-4 text-emerald-600" />
            <span>
              Persistent cloud photo storage connected via{" "}
              <strong className="uppercase">{storageStatus.provider}</strong>.
            </span>
          </div>
        )}

        {toast && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 shadow-sm">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{toast}</span>
          </div>
        )}

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              Gallery &amp; Projects
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-navy-950">
              {projects.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              Active Engineers
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-navy-950">
              {engineers.filter((e) => e.isActive).length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Quote Leads</p>
            <p className="mt-1 font-display text-2xl font-bold text-navy-950">
              {quotes.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              Career &amp; Vendor Apps
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-navy-950">
              {applications.length}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {[
            {
              id: "GALLERY" as const,
              label: "Gallery & Projects",
              icon: ImagePlus,
            },
            {
              id: "TRACKING" as const,
              label: "Live Tracking",
              icon: Radar,
            },
            {
              id: "HERO" as const,
              label: "Hero Showcase",
              icon: LayoutTemplate,
            },
            {
              id: "ADMIN_USERS" as const,
              label: "Admin Users",
              icon: ShieldCheck,
            },
            {
              id: "QUOTES" as const,
              label: "Quotes & Leads CRM",
              icon: FileText,
            },
            {
              id: "TESTIMONIALS" as const,
              label: "Testimonials",
              icon: MessageSquareQuote,
            },
            {
              id: "APPLICATIONS" as const,
              label: "Careers & Vendors",
              icon: Briefcase,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-display text-xs font-bold transition sm:text-sm ${
                  active
                    ? "bg-navy-900 text-amber-400 shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:text-navy-950"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: GALLERY & PROJECTS */}
        {activeTab === "GALLERY" && (
          <GalleryProjectManager
            projects={projects}
            engineers={engineers}
            onProjectsChange={setProjects}
            onEngineerCreated={handleEngineerCreated}
            onEngineerDeleted={handleEngineerDeleted}
            onNotify={notify}
          />
        )}

        {/* TAB 2: LIVE TRACKING */}
        {activeTab === "TRACKING" && (
          <LiveTrackingManager
            projects={projects}
            engineers={engineers}
            onProjectsChange={setProjects}
            onEngineerCreated={handleEngineerCreated}
            onEngineerDeleted={handleEngineerDeleted}
            onNotify={notify}
          />
        )}

        {/* TAB 3: HERO SHOWCASE */}
        {activeTab === "HERO" && (
          <HeroShowcaseManager
            initialHero={heroShowcase}
            projects={projects}
            onHeroUpdated={setHeroShowcase}
            onNotify={notify}
          />
        )}

        {/* TAB 4: ADMIN USERS */}
        {activeTab === "ADMIN_USERS" && (
          <AdminUsersManager
            adminUsers={adminUsers}
            currentAdminId={currentAdminId}
            onAdminUsersChange={setAdminUsers}
            onCurrentUserUpdated={(updated) => {
              setCurrentDisplayName(updated.name);
              setCurrentDisplayUsername(updated.username);
            }}
            onNotify={notify}
          />
        )}

        {/* TAB 3: QUOTES CRM */}
        {activeTab === "QUOTES" && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="search"
                    value={quoteQuery}
                    onChange={(e) => setQuoteQuery(e.target.value)}
                    placeholder="Filter leads by client, ref code, city..."
                    className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <select
                  value={quoteStatusFilter}
                  onChange={(e) => setQuoteStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-950"
                >
                  <option value="ALL">All Statuses</option>
                  {QUOTE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <a
                href={exportCsvHref}
                download
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2 font-display text-xs font-bold text-navy-950 hover:bg-amber-400 transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Filtered CSV</span>
              </a>
            </div>

            <div className="space-y-4">
              {filteredQuotes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                  No matching quote leads found.
                </div>
              ) : (
                filteredQuotes.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-navy-900 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-400">
                            {q.referenceCode}
                          </span>
                          <span className="font-display text-base font-bold text-navy-950">
                            {q.fullName}
                          </span>
                          <span className="text-xs text-slate-500">
                            &bull; {q.city}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">
                          {q.phone} &bull; {q.email} &bull;{" "}
                          <strong>{q.serviceType}</strong> ({q.projectType})
                        </p>
                        {q.estimatedMinInr && q.estimatedMaxInr && (
                          <p className="mt-1.5 inline-block rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-900">
                            Locked Estimate:{" "}
                            {formatInrCurrency(q.estimatedMinInr)} –{" "}
                            {formatInrCurrency(q.estimatedMaxInr)} (
                            {q.builtUpAreaSqFt?.toLocaleString("en-IN")} sq.ft.,{" "}
                            {q.finishGrade})
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {savingQuoteId === q.id && (
                          <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                        )}
                        <select
                          value={q.status}
                          onChange={(e) =>
                            handleUpdateQuote(q.id, { status: e.target.value })
                          }
                          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono text-xs font-bold text-navy-950"
                        >
                          {QUOTE_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <p className="mt-3 rounded-xl bg-surface-muted p-3 text-xs text-slate-700">
                      {q.message}
                    </p>

                    <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-1 items-center gap-2">
                        <input
                          type="text"
                          defaultValue={q.adminNotes || ""}
                          placeholder="Add internal engineering notes & press blur to save..."
                          onBlur={(e) => {
                            if (e.target.value !== (q.adminNotes || "")) {
                              handleUpdateQuote(q.id, {
                                adminNotes: e.target.value,
                              });
                            }
                          }}
                          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 focus:border-amber-500 focus:outline-none"
                        />
                      </div>
                      {q.attachmentUrl && (
                        <a
                          href={q.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>{q.attachmentName || "View Site Plan"}</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: TESTIMONIALS */}
        {activeTab === "TESTIMONIALS" && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateTestimonial}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5"
            >
              <h3 className="font-display text-lg font-bold text-navy-950">
                Add Verified Client Review
              </h3>
              <input
                required
                placeholder="Client Name"
                value={newTestimonial.clientName}
                onChange={(e) =>
                  setNewTestimonial({
                    ...newTestimonial,
                    clientName: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Designation (e.g. Managing Director)"
                value={newTestimonial.designation}
                onChange={(e) =>
                  setNewTestimonial({
                    ...newTestimonial,
                    designation: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Company / Organization"
                value={newTestimonial.company}
                onChange={(e) =>
                  setNewTestimonial({
                    ...newTestimonial,
                    company: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Project Reference"
                value={newTestimonial.projectRef}
                onChange={(e) =>
                  setNewTestimonial({
                    ...newTestimonial,
                    projectRef: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Client testimonial quote..."
                value={newTestimonial.quote}
                onChange={(e) =>
                  setNewTestimonial({
                    ...newTestimonial,
                    quote: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-amber-500 px-4 py-2.5 font-display text-xs font-bold text-navy-950 hover:bg-amber-400"
              >
                Publish Testimonial
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div>
                    <p className="font-display text-base font-bold text-navy-950">
                      {t.clientName}{" "}
                      <span className="text-xs font-normal text-slate-500">
                        &bull; {t.designation}, {t.company}
                      </span>
                    </p>
                    <p className="mt-1 text-xs font-semibold text-amber-700">
                      {t.projectRef}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteTestimonial(t.id)}
                    aria-label="Delete testimonial"
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: CAREERS & VENDORS */}
        {activeTab === "APPLICATIONS" && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              {["ALL", "CAREER", "VENDOR"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setAppTypeFilter(t)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                    appTypeFilter === t
                      ? "bg-navy-900 text-white"
                      : "border border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {filteredApps.map((app) => (
                <div
                  key={app.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-navy-900 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-400">
                          {app.referenceCode}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            app.type === "CAREER"
                              ? "bg-sky-100 text-sky-800"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {app.type}
                        </span>
                        <h3 className="font-display text-base font-bold text-navy-950">
                          {app.fullName}
                        </h3>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {app.roleOrCategory}
                        {app.companyName ? ` • ${app.companyName}` : ""}
                        {app.gstNumber ? ` • GST: ${app.gstNumber}` : ""}
                        {app.experienceYears !== null &&
                        app.experienceYears !== undefined
                          ? ` • ${app.experienceYears} yrs exp`
                          : ""}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {app.phone} &bull; {app.email}
                      </p>
                    </div>

                    <select
                      value={app.status}
                      onChange={(e) =>
                        handleUpdateApplication(app.id, {
                          status: e.target.value,
                        })
                      }
                      className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono text-xs font-bold text-navy-950"
                    >
                      {APPLICATION_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {app.notes && (
                    <p className="mt-3 rounded-xl bg-surface-muted p-3 text-xs text-slate-700">
                      {app.notes}
                    </p>
                  )}

                  {app.documentUrl && (
                    <div className="mt-3">
                      <a
                        href={app.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:underline"
                      >
                        <Building2 className="h-3.5 w-3.5" />
                        <span>
                          {app.documentName || "Download Attached Document"}
                        </span>
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
