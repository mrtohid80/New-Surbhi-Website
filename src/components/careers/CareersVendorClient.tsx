"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  FileUp,
  HardHat,
  Loader2,
  Send,
  Truck,
  X,
} from "lucide-react";

const CAREER_ROLES = [
  "Site Civil Engineer",
  "Structural Design Engineer",
  "Project Manager (PMC)",
  "Quantity Surveyor / Billing Engineer",
  "Safety Officer (HSE)",
  "Site Supervisor / Foreman",
];

const VENDOR_CATEGORIES = [
  "RMC & Cement Supplier",
  "TMT Steel & Structural Fabricator",
  "Electrical & Plumbing MEP Contractor",
  "Tiles, Marble & Granite Supplier",
  "Waterproofing & Facade Glazing",
  "Earthmoving & Heavy Equipment Rental",
];

export function CareersVendorClient() {
  const [type, setType] = useState<"CAREER" | "VENDOR">("CAREER");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [roleOrCategory, setRoleOrCategory] = useState(CAREER_ROLES[0]);
  const [experienceYears, setExperienceYears] = useState("3");
  const [gstNumber, setGstNumber] = useState("");
  const [notes, setNotes] = useState("");

  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [documentName, setDocumentName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const switchMode = (nextType: "CAREER" | "VENDOR") => {
    setType(nextType);
    setRoleOrCategory(
      nextType === "CAREER" ? CAREER_ROLES[0] : VENDOR_CATEGORIES[0]
    );
    setError(null);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setDocumentUrl(data.asset.url);
      setDocumentName(data.asset.fileName);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          fullName,
          email,
          phone,
          companyName: type === "VENDOR" ? companyName : null,
          roleOrCategory,
          experienceYears: experienceYears ? Number(experienceYears) : null,
          gstNumber: type === "VENDOR" ? gstNumber : null,
          documentUrl,
          documentName,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit application.");
      }
      setReferenceCode(data.referenceCode);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Submission failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left Info Column */}
      <div className="lg:col-span-5 space-y-5">
        <div className="rounded-2xl border border-navy-800 bg-obsidian p-6 text-white shadow-architectural-xl sm:p-8">
          <h2 className="font-display text-2xl font-bold text-white">
            Grow With Solapur&apos;s Modern Civil Engineering Team
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            Whether you are an ambitious civil engineer looking to lead high-craft
            sites or a certified materials/MEP supplier seeking long-term project
            contracts across Maharashtra, register directly with our team.
          </p>

          <div className="mt-6 space-y-4 border-t border-white/10 pt-6 text-xs">
            <div className="flex items-start gap-3">
              <HardHat className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <p className="font-display text-sm font-bold text-white">
                  Engineering &amp; Site Management Roles
                </p>
                <p className="mt-0.5 text-slate-400">
                  Active openings for Site Civil Engineers, Quantity Surveyors,
                  and Supervisors in Solapur &amp; Pune corridors.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <p className="font-display text-sm font-bold text-white">
                  Approved Vendor &amp; Subcontractor Empanelment
                </p>
                <p className="mt-0.5 text-slate-400">
                  Transparent milestone-based payouts for RMC, TMT steel,
                  electrical/plumbing contractors, and facade fabricators.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Interactive Form */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-architectural sm:p-8">
          {/* Type Switcher */}
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-surface-muted p-1.5">
            {[
              { id: "CAREER" as const, label: "Career Application", icon: Briefcase },
              { id: "VENDOR" as const, label: "Vendor Registration", icon: Building2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = type === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchMode(tab.id)}
                  className={`relative flex items-center justify-center gap-2 rounded-lg px-4 py-3 font-display text-xs font-bold sm:text-sm transition ${
                    active ? "text-navy-950" : "text-slate-600 hover:text-navy-950"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="careerVendorTab"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-amber-400 shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {referenceCode ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="mt-3 font-display text-xl font-bold text-navy-950">
                {type === "CAREER"
                  ? "Application Submitted"
                  : "Vendor Empanelment Received"}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Reference Code:{" "}
                <span className="font-mono font-bold text-navy-950">
                  {referenceCode}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setReferenceCode(null);
                  setFullName("");
                  setEmail("");
                  setPhone("");
                  setCompanyName("");
                  setGstNumber("");
                  setNotes("");
                  setDocumentName(null);
                  setDocumentUrl(null);
                }}
                className="mt-5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-bold text-white"
              >
                Submit Another Entry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    {type === "CAREER" ? "Full Name *" : "Authorized Contact Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 91759 42589"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    {type === "CAREER"
                      ? "Position Applied For *"
                      : "Trade / Supply Category *"}
                  </label>
                  <select
                    value={roleOrCategory}
                    onChange={(e) => setRoleOrCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                  >
                    {(type === "CAREER" ? CAREER_ROLES : VENDOR_CATEGORIES).map(
                      (item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              {type === "VENDOR" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Company / Firm Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Registered firm name"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      GSTIN Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. 27AABCU9603R1ZM"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm uppercase text-navy-950 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    {type === "CAREER"
                      ? "Upload Resume / CV (PDF)"
                      : "Company Profile / Rate Card (PDF)"}
                  </label>
                  <label className="flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-slate-300 bg-surface-muted px-3.5 py-2.5 text-xs font-medium text-slate-600 hover:border-amber-500 transition">
                    <span className="flex items-center gap-2 truncate">
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                      ) : (
                        <FileUp className="h-4 w-4 text-amber-600" />
                      )}
                      <span className="truncate">
                        {uploading
                          ? "Uploading..."
                          : documentName || "Attach PDF / Image (Max 10MB)"}
                      </span>
                    </span>
                    {documentName && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setDocumentName(null);
                          setDocumentUrl(null);
                        }}
                        className="ml-2 text-slate-400 hover:text-red-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/png,image/webp"
                      onChange={handleUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  {type === "CAREER"
                    ? "Key Projects Executed & Qualifications"
                    : "Supply Capacity, Service Regions & Key Clients"}
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share relevant credentials, past site works, or supply capacity..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-3.5 font-display text-sm font-bold text-navy-950 shadow-accent-glow hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>
                      {type === "CAREER"
                        ? "Submit Career Application"
                        : "Submit Vendor Registration"}
                    </span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
