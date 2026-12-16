"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileUp,
  Loader2,
  Lock,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { SERVICES_LIST } from "@/lib/company";
import { formatInrCurrency } from "@/lib/validations";
import type { LockedEstimatePrefill } from "@/components/quote/QuoteContext";

interface SmartQuoteFormProps {
  prefill?: LockedEstimatePrefill | null;
  onSuccess?: () => void;
  compact?: boolean;
}

export function SmartQuoteForm({
  prefill,
  onSuccess,
  compact = false,
}: SmartQuoteFormProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [serviceType, setServiceType] = useState(
    prefill?.serviceType || "Residential Construction"
  );
  const [projectType, setProjectType] = useState(
    prefill?.projectType || "RESIDENTIAL"
  );
  const [city, setCity] = useState("Solapur, Maharashtra");
  const [preferredCallbackDate, setPreferredCallbackDate] = useState("");
  const [message, setMessage] = useState("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(true);

  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.serviceType) setServiceType(prefill.serviceType);
    if (prefill.projectType) setProjectType(prefill.projectType);
    if (prefill.fullName && !fullName) setFullName(prefill.fullName);
    if (prefill.phone && !phone) setPhone(prefill.phone);
    if (prefill.email && !email) setEmail(prefill.email);
    if (prefill.city) setCity(prefill.city);
    if (prefill.note && !message) setMessage(prefill.note);
  }, [prefill, message, fullName, phone, email]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }
      setAttachmentUrl(data.asset.url);
      setAttachmentName(data.asset.fileName);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleNextStep = () => {
    setError(null);
    if (step === 1) {
      if (!serviceType || !projectType || city.trim().length < 2) {
        setError("Please select your service discipline and enter the site city.");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (message.trim().length < 8) {
        setError(
          "Please describe your site scope (minimum 8 characters, e.g. plot dimensions or built-up area)."
        );
        return;
      }
      setStep(3);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[0-9+\s\-()]{8,18}$/.test(phone.trim())) {
      setError("Please provide a valid 10-digit mobile number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please provide a valid email address.");
      return;
    }
    if (!consent) {
      setError("Please accept the engineering consultation consent.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          serviceType,
          projectType,
          city,
          builtUpAreaSqFt: prefill?.builtUpAreaSqFt ?? null,
          floors: prefill?.floors ?? null,
          finishGrade: prefill?.finishGrade ?? null,
          estimatedMinInr: prefill?.estimatedMinInr ?? null,
          estimatedMaxInr: prefill?.estimatedMaxInr ?? null,
          estimatedBreakdown: prefill?.estimatedBreakdown ?? null,
          preferredCallbackDate: preferredCallbackDate || null,
          message,
          attachmentUrl,
          attachmentName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit request.");
      }
      setReferenceCode(data.referenceCode);
      onSuccess?.();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit quote request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (referenceCode) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h4 className="font-display text-xl font-bold text-navy-950">
          Consultation Request Logged
        </h4>
        <p className="mt-1.5 text-sm text-slate-600">
          Your reference ID is{" "}
          <span className="font-mono font-bold text-navy-900">
            {referenceCode}
          </span>
          . Confirmation has been dispatched to <strong>{email}</strong>.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Our Solapur civil engineering desk will call you within 24 business hours.
        </p>
        <button
          type="button"
          onClick={() => {
            setReferenceCode(null);
            setStep(1);
            setMessage("");
            setAttachmentName(null);
            setAttachmentUrl(null);
          }}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 transition"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Locked Estimate Banner */}
      {prefill?.estimatedMinInr && prefill?.estimatedMaxInr && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-300/80 bg-amber-50 px-4 py-3 text-xs text-navy-900">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              Locked Estimate Attached:{" "}
              {formatInrCurrency(prefill.estimatedMinInr)} –{" "}
              {formatInrCurrency(prefill.estimatedMaxInr)}
            </p>
            <p className="text-slate-600">
              {prefill.builtUpAreaSqFt?.toLocaleString("en-IN")} sq.ft. •{" "}
              {prefill.floors || 1} floor(s) • {prefill.finishGrade} grade
            </p>
          </div>
        </div>
      )}

      {/* Stepper Indicator */}
      <div className="flex items-center justify-between gap-2">
        {[
          { num: 1, label: "Scope" },
          { num: 2, label: "Site & Plan" },
          { num: 3, label: "Contact" },
        ].map((item) => {
          const active = step === item.num;
          const completed = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                if (item.num < step) setStep(item.num as 1 | 2 | 3);
              }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "border-amber-500 bg-amber-50 text-navy-950"
                  : completed
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-slate-50 text-slate-400"
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                  active
                    ? "bg-amber-500 text-navy-950"
                    : completed
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-500"
                }`}
              >
                {item.num}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Service Discipline *
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  >
                    {SERVICES_LIST.map((svc) => (
                      <option key={svc.id} value={svc.title}>
                        {svc.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Project Category *
                  </label>
                  <select
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  >
                    <option value="RESIDENTIAL">Residential / Villa</option>
                    <option value="COMMERCIAL">Commercial / Retail</option>
                    <option value="INDUSTRIAL">Industrial / PEB Warehouse</option>
                    <option value="INFRASTRUCTURE">Civil / Infrastructure</option>
                    <option value="INTERIOR">Interior &amp; Finishing</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Site City / Locality *
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Jule Solapur, Hotgi Road, Pune..."
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-800 transition"
              >
                <span>Continue to Site Details</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Preferred Callback Date
                  </label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="date"
                      value={preferredCallbackDate}
                      onChange={(e) => setPreferredCallbackDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Attach Site Plan / PDF (Optional)
                  </label>
                  <label className="flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-600 hover:border-amber-500 hover:bg-amber-50/40 transition">
                    <span className="flex items-center gap-2 truncate">
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                      ) : (
                        <FileUp className="h-4 w-4 text-amber-600" />
                      )}
                      <span className="truncate">
                        {uploading
                          ? "Uploading..."
                          : attachmentName || "PDF, JPG, PNG (Max 10MB)"}
                      </span>
                    </span>
                    {attachmentName && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setAttachmentName(null);
                          setAttachmentUrl(null);
                        }}
                        className="ml-2 text-slate-400 hover:text-red-600"
                        aria-label="Remove uploaded file"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  {uploadError && (
                    <p className="mt-1 text-[11px] text-red-600">{uploadError}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Project Specifications &amp; Requirements *
                </label>
                <textarea
                  rows={compact ? 3 : 4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Plot dimensions, number of floors, current site condition, and target start timeline..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-800 transition"
                >
                  <span>Continue to Contact</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 91759 42589"
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                />
                <span>
                  I consent to receiving itemized BOQ estimates and consultation
                  calls from <strong>Surbhi Constructions Pvt. Ltd.</strong>
                </span>
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3 text-sm font-bold text-navy-950 shadow-accent-glow hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 transition"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Submit Request for Estimate</span>
                    </>
                  )}
                </button>
              </div>
              <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Confidential NDA-protected site plans &amp; zero-obligation BOQ
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
