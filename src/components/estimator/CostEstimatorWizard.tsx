"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  Calculator,
  Calendar,
  Download,
  Factory,
  FileText,
  Home,
  ImageDown,
  Layers,
  Loader2,
  MapPin,
  Paintbrush,
  Plus,
  RefreshCw,
  RotateCcw,
  Route,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { COMPANY_INFO } from "@/lib/company";
import {
  BOQ_UNIT_OPTIONS,
  buildDefaultBoqItems,
  calculateQuotationTotals,
  DEFAULT_QUOTATION_TERMS,
  formatFloorLabel,
  formatIndianRupees,
  generateQuotationNumber,
  getSuggestedBaseRatePerSqFt,
  QUOTATION_GRADE_OPTIONS,
  QUOTATION_TYPE_OPTIONS,
  recalculateBoqForAreaAndRate,
  type BoqLineItem,
  type ConstructionCategory,
  type DiscountMode,
  type QuotationGrade,
} from "@/lib/quotation";
import {
  exportQuotationAsPdf,
  exportQuotationAsPng,
  preloadImageAsDataUrl,
} from "@/lib/quotation-export";
import { useQuoteModal } from "@/components/quote/QuoteContext";
import { QuotationSheetPreview } from "@/components/estimator/QuotationSheetPreview";

const TYPE_ICONS: Record<
  ConstructionCategory,
  React.ComponentType<{ className?: string }>
> = {
  RESIDENTIAL: Home,
  COMMERCIAL: Building2,
  INDUSTRIAL: Factory,
  INFRASTRUCTURE: Route,
  INTERIOR: Paintbrush,
};

const QUICK_CUSTOM_ADDONS = [
  {
    description: "Compound Wall & MS Main Gate",
    quantity: 220,
    unit: "Rmt",
    rate: 1650,
  },
  {
    description: "Borewell Drilling & Submersible Pump",
    quantity: 1,
    unit: "LS",
    rate: 95000,
  },
  {
    description: "Passenger Lift Supply & Shaft Installation",
    quantity: 1,
    unit: "Nos.",
    rate: 850000,
  },
  {
    description: "Solar Rooftop Grid-Tie System (5 kW)",
    quantity: 1,
    unit: "LS",
    rate: 265000,
  },
  {
    description: "Modular Kitchen & Wardrobe Carpentry",
    quantity: 1,
    unit: "LS",
    rate: 320000,
  },
] as const;

const GST_PRESETS = [
  { value: 0, label: "0% — Exclusive of GST" },
  { value: 5, label: "5% GST" },
  { value: 12, label: "12% GST" },
  { value: 18, label: "18% GST" },
] as const;

export function CostEstimatorWizard() {
  const { openQuoteModal } = useQuoteModal();
  const exportSheetRef = useRef<HTMLDivElement | null>(null);

  // Header & Client Meta
  const [quotationNumber, setQuotationNumber] = useState("SC-QT-2026-101");
  const [quotationDate, setQuotationDate] = useState("2026-12-16");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [projectTitle, setProjectTitle] = useState(
    "Proposed G+1 Residential Villa"
  );
  const [siteLocation, setSiteLocation] = useState("Solapur, Maharashtra");

  // Project Specs & Base Rate
  const [projectType, setProjectType] =
    useState<ConstructionCategory>("RESIDENTIAL");
  const [grade, setGrade] = useState<QuotationGrade>("PREMIUM");
  const [builtUpAreaSqFt, setBuiltUpAreaSqFt] = useState<number>(3000);
  const [floors, setFloors] = useState<number>(2);
  const [baseRatePerSqFt, setBaseRatePerSqFt] = useState<number>(2250);

  // BOQ Line Items
  const [items, setItems] = useState<BoqLineItem[]>(() =>
    buildDefaultBoqItems(3000, 2250)
  );

  // Discounts, GST & Terms
  const [discountMode, setDiscountMode] = useState<DiscountMode>("AMOUNT");
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [gstPercent, setGstPercent] = useState<number>(0);
  const [terms, setTerms] = useState<string>(DEFAULT_QUOTATION_TERMS);

  // View & Export State
  const [showSheetPreview, setShowSheetPreview] = useState<boolean>(true);
  const [exportingType, setExportingType] = useState<"PDF" | "PNG" | null>(
    null
  );
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [logoDataUrl, setLogoDataUrl] = useState<string>(COMPANY_INFO.logoPath);

  // Client-only initialization for today's date, unique quotation number & data-URI logo
  useEffect(() => {
    setQuotationNumber(generateQuotationNumber());
    setQuotationDate(new Date().toISOString().slice(0, 10));
    preloadImageAsDataUrl(COMPANY_INFO.logoPath).then((resolved) => {
      setLogoDataUrl(resolved);
    });
  }, []);

  const totals = useMemo(
    () =>
      calculateQuotationTotals({
        items,
        discountMode,
        discountValue,
        gstPercent,
      }),
    [items, discountMode, discountValue, gstPercent]
  );

  const selectedTypeMeta =
    QUOTATION_TYPE_OPTIONS.find((t) => t.id === projectType) ??
    QUOTATION_TYPE_OPTIONS[0];
  const selectedGradeMeta =
    QUOTATION_GRADE_OPTIONS.find((g) => g.id === grade) ??
    QUOTATION_GRADE_OPTIONS[1];

  const handleSelectProjectType = (nextType: ConstructionCategory) => {
    setProjectType(nextType);
    const meta = QUOTATION_TYPE_OPTIONS.find((t) => t.id === nextType);
    if (meta && projectTitle.startsWith("Proposed ")) {
      const floorText = floors <= 1 ? "Single-Storey" : `G+${floors - 1}`;
      setProjectTitle(`Proposed ${floorText} ${meta.label} Project`);
    }
    if (grade !== "CUSTOM") {
      const nextRate = getSuggestedBaseRatePerSqFt(
        nextType,
        grade,
        floors,
        baseRatePerSqFt
      );
      setBaseRatePerSqFt(nextRate);
      setItems((prev) =>
        recalculateBoqForAreaAndRate(prev, builtUpAreaSqFt, nextRate)
      );
    }
  };

  const handleSelectGrade = (nextGrade: QuotationGrade) => {
    setGrade(nextGrade);
    if (nextGrade !== "CUSTOM") {
      const nextRate = getSuggestedBaseRatePerSqFt(
        projectType,
        nextGrade,
        floors,
        baseRatePerSqFt
      );
      setBaseRatePerSqFt(nextRate);
      setItems((prev) =>
        recalculateBoqForAreaAndRate(prev, builtUpAreaSqFt, nextRate)
      );
    }
  };

  const handleAreaChange = (nextAreaRaw: number) => {
    const safeArea = Math.min(500000, Math.max(100, Math.round(nextAreaRaw || 100)));
    setBuiltUpAreaSqFt(safeArea);
    setItems((prev) =>
      recalculateBoqForAreaAndRate(prev, safeArea, baseRatePerSqFt)
    );
  };

  const handleFloorsChange = (nextFloorsRaw: number) => {
    const safeFloors = Math.min(30, Math.max(1, Math.round(nextFloorsRaw || 1)));
    setFloors(safeFloors);
    if (grade !== "CUSTOM") {
      const nextRate = getSuggestedBaseRatePerSqFt(
        projectType,
        grade,
        safeFloors,
        baseRatePerSqFt
      );
      setBaseRatePerSqFt(nextRate);
      setItems((prev) =>
        recalculateBoqForAreaAndRate(prev, builtUpAreaSqFt, nextRate)
      );
    }
  };

  const handleCustomBaseRateChange = (nextRateRaw: number) => {
    const safeRate = Math.max(0, Math.round(nextRateRaw || 0));
    setBaseRatePerSqFt(safeRate);
    setGrade("CUSTOM");
    setItems((prev) =>
      recalculateBoqForAreaAndRate(prev, builtUpAreaSqFt, safeRate)
    );
  };

  const handleUpdateRow = (
    id: string,
    patch: Partial<
      Pick<
        BoqLineItem,
        "description" | "quantity" | "unit" | "rate" | "amount" | "isManualAmount"
      >
    >
  ) => {
    setItems((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const nextRow: BoqLineItem = { ...row, ...patch };
        if (patch.amount !== undefined) {
          nextRow.amount = Math.max(0, Math.round(patch.amount));
          nextRow.isManualAmount = true;
        } else if (patch.quantity !== undefined || patch.rate !== undefined) {
          const qty = Math.max(0, Number(nextRow.quantity) || 0);
          const rate = Math.max(0, Number(nextRow.rate) || 0);
          nextRow.amount = Math.round(qty * rate);
          nextRow.isManualAmount = false;
        }
        return nextRow;
      })
    );
  };

  const handleAddCustomRow = (preset?: {
    description: string;
    quantity: number;
    unit: string;
    rate: number;
  }) => {
    const qty = preset?.quantity ?? 1;
    const rate = preset?.rate ?? 0;
    const newRow: BoqLineItem = {
      id: `boq-custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      description: preset?.description ?? "Additional Custom Work Item",
      quantity: qty,
      unit: preset?.unit ?? "LS",
      rate,
      amount: Math.round(qty * rate),
      isCustom: true,
      isManualAmount: false,
    };
    setItems((prev) => [...prev, newRow]);
  };

  const handleDeleteRow = (id: string) => {
    setItems((prev) => prev.filter((row) => row.id !== id));
  };

  const handleResetDefaults = () => {
    const suggestedRate = getSuggestedBaseRatePerSqFt(
      projectType,
      grade,
      floors,
      baseRatePerSqFt
    );
    setBaseRatePerSqFt(suggestedRate);
    setItems(buildDefaultBoqItems(builtUpAreaSqFt, suggestedRate));
    setExportNotice("Restored standard BOQ stages and percentages.");
    setTimeout(() => setExportNotice(null), 3500);
  };

  const handleExportPdf = async () => {
    if (!exportSheetRef.current) return;
    setExportingType("PDF");
    setExportNotice(null);
    try {
      await exportQuotationAsPdf(exportSheetRef.current, "quotation.pdf");
      setExportNotice("Downloaded quotation.pdf successfully.");
    } catch {
      setExportNotice("Could not generate PDF. Please try again.");
    } finally {
      setExportingType(null);
      setTimeout(() => setExportNotice(null), 4000);
    }
  };

  const handleExportPng = async () => {
    if (!exportSheetRef.current) return;
    setExportingType("PNG");
    setExportNotice(null);
    try {
      await exportQuotationAsPng(exportSheetRef.current, "quotation.png");
      setExportNotice("Saved quotation.png successfully.");
    } catch {
      setExportNotice("Could not export PNG image. Please try again.");
    } finally {
      setExportingType(null);
      setTimeout(() => setExportNotice(null), 4000);
    }
  };

  const handleSubmitQuoteRequest = () => {
    const safeMin = Math.round(totals.grandTotal * 0.95);
    const safeMax = Math.round(totals.grandTotal * 1.05);
    openQuoteModal({
      projectType,
      serviceType: selectedTypeMeta.service,
      builtUpAreaSqFt,
      floors,
      finishGrade: grade === "CUSTOM" ? "PREMIUM" : grade,
      estimatedMinInr: safeMin,
      estimatedMaxInr: safeMax,
      fullName: clientName.trim() || undefined,
      phone: clientPhone.trim() || undefined,
      email: clientEmail.trim() || undefined,
      city: siteLocation.trim() || undefined,
      note: `Quotation ${quotationNumber} (${
        projectTitle || selectedTypeMeta.label
      }) — ${builtUpAreaSqFt.toLocaleString("en-IN")} sq.ft., ${
        floors
      } floor(s), ${selectedGradeMeta.title} grade. BOQ Grand Total: ${formatIndianRupees(
        totals.grandTotal
      )} (${items.length} line items, GST ${gstPercent}%).`,
    });
  };

  const sheetProps = {
    quotationNumber,
    quotationDate,
    clientName,
    clientPhone,
    clientEmail,
    projectTitle,
    siteLocation,
    constructionTypeLabel: selectedTypeMeta.label,
    gradeLabel: selectedGradeMeta.title,
    builtUpAreaSqFt,
    floors,
    baseRatePerSqFt,
    items,
    discountMode,
    discountValue,
    gstPercent,
    totals,
    terms,
    logoSrc: logoDataUrl,
  };

  return (
    <div className="space-y-8">
      {/* Sticky Summary & Export Action Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-navy-800 bg-gradient-to-r from-obsidian via-navy-950 to-navy-900 p-5 text-white shadow-architectural-xl lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3 w-3" />
              100% Editable Quotation Builder
            </span>
            <span className="font-mono text-xs text-slate-300">
              {quotationNumber} &bull; {items.length} Items
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <span className="text-xs uppercase tracking-wider text-slate-400">
              Grand Total:
            </span>
            <span className="font-display text-3xl font-extrabold text-amber-400 sm:text-4xl">
              {formatIndianRupees(totals.grandTotal)}
            </span>
            <span className="font-mono text-xs text-slate-300">
              ({formatIndianRupees(baseRatePerSqFt)}/sq.ft. base)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowSheetPreview((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 font-display text-xs font-bold text-white hover:bg-white/20 transition"
          >
            <FileText className="h-4 w-4 text-amber-400" />
            <span>{showSheetPreview ? "Hide A4 Preview" : "Preview A4 Sheet"}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exportingType !== null}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 font-display text-xs font-bold text-navy-950 shadow-accent-glow hover:bg-amber-400 disabled:opacity-60 transition"
          >
            {exportingType === "PDF" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>Download as PDF</span>
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            disabled={exportingType !== null}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-2.5 font-display text-xs font-bold text-amber-300 hover:bg-amber-500/25 disabled:opacity-60 transition"
          >
            {exportingType === "PNG" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImageDown className="h-4 w-4" />
            )}
            <span>Save as Image</span>
          </button>

          <button
            type="button"
            onClick={handleSubmitQuoteRequest}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 font-display text-xs font-bold text-navy-950 hover:bg-amber-100 transition"
          >
            <Send className="h-3.5 w-3.5 text-amber-600" />
            <span>Submit Quote Request</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"
        >
          {exportNotice}
        </div>
      )}

      {/* A. Editable Client & Quotation Header + B. Project Specs & Base Rate */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* A. Client & Quotation Header Fields */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-architectural lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-600">
                Section 01
              </span>
              <h3 className="font-display text-base font-bold text-navy-950">
                Client &amp; Quotation Header
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setQuotationNumber(generateQuotationNumber())}
              title="Generate New Quotation Number"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw className="h-3 w-3 text-amber-600" />
              <span>New Ref</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Quotation No.
              </label>
              <input
                type="text"
                value={quotationNumber}
                onChange={(e) => setQuotationNumber(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs font-bold text-navy-950 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Quotation Date
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="date"
                  value={quotationDate}
                  onChange={(e) => setQuotationDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 py-2 pl-8 pr-2.5 text-xs font-medium text-navy-950 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Prepared For (Client / Company Name)
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Mr. Rajesh Kulkarni / Apex Developers"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Client Phone
              </label>
              <input
                type="tel"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Client Email
              </label>
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="client@example.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Project Title
              </label>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="Proposed G+2 Residential Villa"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Site Location
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-amber-600" />
                <input
                  type="text"
                  value={siteLocation}
                  onChange={(e) => setSiteLocation(e.target.value)}
                  placeholder="Solapur, Maharashtra"
                  className="w-full rounded-lg border border-slate-300 py-2 pl-8 pr-3 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* B. Editable Project Specs & Base Rate */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-architectural lg:col-span-7">
          <div className="border-b border-slate-100 pb-3">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-600">
              Section 02
            </span>
            <h3 className="font-display text-base font-bold text-navy-950">
              Project Scope, Area &amp; Base Rate Configuration
            </h3>
          </div>

          {/* Construction Type */}
          <div>
            <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Construction Type
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {QUOTATION_TYPE_OPTIONS.map((opt) => {
                const Icon = TYPE_ICONS[opt.id];
                const active = projectType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectProjectType(opt.id)}
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-amber-500 bg-amber-50/80 shadow-sm"
                        : "border-slate-200 bg-slate-50/60 hover:border-slate-300"
                    }`}
                  >
                    <Icon
                      className={`mb-1.5 h-4 w-4 ${
                        active ? "text-amber-600" : "text-slate-500"
                      }`}
                    />
                    <span className="font-display text-xs font-bold text-navy-950">
                      {opt.label}
                    </span>
                    <span className="text-[10px] text-slate-500">{opt.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Construction Grade */}
          <div>
            <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Specification Grade
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {QUOTATION_GRADE_OPTIONS.map((g) => {
                const active = grade === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleSelectGrade(g.id)}
                    className={`flex flex-col rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-amber-500 bg-navy-950 text-white shadow-sm"
                        : "border-slate-200 bg-white text-navy-950 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display text-xs font-bold">
                        {g.title}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          active
                            ? "bg-amber-500 text-navy-950"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {g.tag}
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-[10px] leading-snug ${
                        active ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {g.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Area Slider + Floors + Editable Base Rate */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="boqAreaSlider"
                  className="text-[11px] font-bold uppercase tracking-wider text-slate-500"
                >
                  Built-Up Area (Sq. Ft.)
                </label>
                <input
                  type="number"
                  min={100}
                  max={500000}
                  step={50}
                  value={builtUpAreaSqFt}
                  onChange={(e) => handleAreaChange(Number(e.target.value))}
                  className="w-24 rounded-lg border border-slate-300 px-2.5 py-1 text-right font-mono text-xs font-bold text-navy-950 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <input
                id="boqAreaSlider"
                type="range"
                min={500}
                max={
                  projectType === "INDUSTRIAL" || projectType === "COMMERCIAL"
                    ? 50000
                    : 15000
                }
                step={50}
                value={Math.min(
                  builtUpAreaSqFt,
                  projectType === "INDUSTRIAL" || projectType === "COMMERCIAL"
                    ? 50000
                    : 15000
                )}
                onChange={(e) => handleAreaChange(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-amber-500"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                <span>500 sq.ft.</span>
                <span>
                  {projectType === "INDUSTRIAL" || projectType === "COMMERCIAL"
                    ? "50,000+ sq.ft."
                    : "15,000 sq.ft."}
                </span>
              </div>
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <Layers className="h-3.5 w-3.5 text-amber-600" />
                <span>Floors</span>
              </label>
              <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => handleFloorsChange(floors - 1)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-navy-900 shadow-sm hover:bg-slate-100"
                >
                  -
                </button>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={floors}
                  onChange={(e) => handleFloorsChange(Number(e.target.value))}
                  aria-label="Number of floors"
                  className="w-full bg-transparent text-center font-mono text-xs font-bold text-navy-950 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleFloorsChange(floors + 1)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-navy-900 shadow-sm hover:bg-slate-100"
                >
                  +
                </button>
              </div>
              <p className="mt-1 text-center font-mono text-[10px] text-slate-500">
                {formatFloorLabel(floors)}
              </p>
            </div>

            <div className="sm:col-span-4">
              <label className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <Calculator className="h-3.5 w-3.5 text-amber-600" />
                <span>Base Rate / Sq. Ft. (₹)</span>
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={baseRatePerSqFt}
                onChange={(e) =>
                  handleCustomBaseRateChange(Number(e.target.value))
                }
                className="w-full rounded-xl border border-amber-400 bg-amber-50/40 px-3 py-2 font-mono text-sm font-extrabold text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
              <p className="mt-1 text-[10px] text-slate-500">
                Edit rate anytime to customize BOQ
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* C. Editable Itemized BOQ Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-architectural sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-600">
              Section 03
            </span>
            <h3 className="font-display text-lg font-bold text-navy-950">
              Editable Bill of Quantities (BOQ)
            </h3>
            <p className="text-xs text-slate-500">
              Click any work description, quantity, unit, rate, or amount cell
              to customize directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-display text-xs font-bold text-navy-900 hover:bg-slate-50 transition"
            >
              <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
              <span>Recalculate / Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddCustomRow()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 font-display text-xs font-bold text-white hover:bg-navy-800 transition"
            >
              <Plus className="h-3.5 w-3.5 text-amber-400" />
              <span>+ Add Custom Item</span>
            </button>
          </div>
        </div>

        {/* Shared unit datalist so users can pick presets or type custom units */}
        <datalist id="boq-units-list">
          {BOQ_UNIT_OPTIONS.map((unit) => (
            <option key={unit} value={unit} />
          ))}
        </datalist>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-surface-muted text-left text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th className="w-10 px-2.5 py-3 text-center">#</th>
                <th className="px-2.5 py-3">Work Item / Description</th>
                <th className="w-28 px-2.5 py-3 text-right">Qty / Area</th>
                <th className="w-28 px-2.5 py-3">Unit</th>
                <th className="w-32 px-2.5 py-3 text-right">Rate (₹)</th>
                <th className="w-36 px-2.5 py-3 text-right">Amount (₹)</th>
                <th className="w-12 px-2 py-3 text-center">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-sm text-slate-500"
                  >
                    No BOQ line items yet. Click &ldquo;+ Add Custom Item&rdquo;
                    or &ldquo;Recalculate / Reset Defaults&rdquo;.
                  </td>
                </tr>
              ) : (
                items.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="transition hover:bg-amber-50/30"
                  >
                    <td className="px-2.5 py-2 text-center font-mono font-semibold text-slate-500">
                      {idx + 1}
                    </td>

                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={row.description}
                        onChange={(e) =>
                          handleUpdateRow(row.id, {
                            description: e.target.value,
                          })
                        }
                        aria-label={`Row ${idx + 1} description`}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-navy-950 focus:border-amber-500 focus:outline-none"
                      />
                    </td>

                    <td className="px-2 py-2">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={row.quantity}
                        onChange={(e) =>
                          handleUpdateRow(row.id, {
                            quantity: Number(e.target.value) || 0,
                          })
                        }
                        aria-label={`Row ${idx + 1} quantity`}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-right font-mono text-xs font-semibold text-navy-950 focus:border-amber-500 focus:outline-none"
                      />
                    </td>

                    <td className="px-2 py-2">
                      <input
                        type="text"
                        list="boq-units-list"
                        value={row.unit}
                        onChange={(e) =>
                          handleUpdateRow(row.id, { unit: e.target.value })
                        }
                        aria-label={`Row ${idx + 1} unit`}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-navy-950 focus:border-amber-500 focus:outline-none"
                      />
                    </td>

                    <td className="px-2 py-2">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={row.rate}
                        onChange={(e) =>
                          handleUpdateRow(row.id, {
                            rate: Number(e.target.value) || 0,
                          })
                        }
                        aria-label={`Row ${idx + 1} rate`}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-right font-mono text-xs font-semibold text-navy-950 focus:border-amber-500 focus:outline-none"
                      />
                    </td>

                    <td className="px-2 py-2">
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={row.amount}
                          onChange={(e) =>
                            handleUpdateRow(row.id, {
                              amount: Number(e.target.value) || 0,
                            })
                          }
                          aria-label={`Row ${idx + 1} amount`}
                          className={`w-full rounded-lg border px-2.5 py-1.5 text-right font-mono text-xs font-bold focus:border-amber-500 focus:outline-none ${
                            row.isManualAmount
                              ? "border-amber-400 bg-amber-50/70 text-amber-950"
                              : "border-slate-200 bg-surface-muted text-navy-950"
                          }`}
                        />
                      </div>
                    </td>

                    <td className="px-2 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleDeleteRow(row.id)}
                        aria-label={`Delete ${row.description}`}
                        title="Remove row"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Quick Custom Add-On Chips */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-[11px]">
          <span className="font-semibold text-slate-500">Quick Add Extras:</span>
          {QUICK_CUSTOM_ADDONS.map((addon) => (
            <button
              key={addon.description}
              type="button"
              onClick={() => handleAddCustomRow(addon)}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-surface-muted px-3 py-1 font-medium text-navy-900 hover:border-amber-400 hover:bg-amber-50 transition"
            >
              <Plus className="h-3 w-3 text-amber-600" />
              <span>{addon.description.split("(")[0].trim()}</span>
            </button>
          ))}
        </div>
      </div>

      {/* D. Editable Discounts, GST, Terms & Live Summary Totals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-architectural lg:col-span-7">
          <div className="border-b border-slate-100 pb-3">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-600">
              Section 04
            </span>
            <h3 className="font-display text-base font-bold text-navy-950">
              Discounts, GST &amp; Terms / Payment Schedule
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Discount */}
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Discount (Optional)
              </label>
              <div className="flex items-center gap-2">
                <div className="flex rounded-lg border border-slate-300 bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setDiscountMode("AMOUNT")}
                    className={`rounded-md px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                      discountMode === "AMOUNT"
                        ? "bg-navy-900 text-amber-400"
                        : "text-slate-600"
                    }`}
                  >
                    ₹
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiscountMode("PERCENT")}
                    className={`rounded-md px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                      discountMode === "PERCENT"
                        ? "bg-navy-900 text-amber-400"
                        : "text-slate-600"
                    }`}
                  >
                    %
                  </button>
                </div>
                <input
                  type="number"
                  min={0}
                  max={discountMode === "PERCENT" ? 100 : undefined}
                  value={discountValue}
                  onChange={(e) =>
                    setDiscountValue(Math.max(0, Number(e.target.value) || 0))
                  }
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs font-bold text-navy-950 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            {/* GST */}
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                GST / Tax (%)
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={
                    GST_PRESETS.some((p) => p.value === gstPercent)
                      ? gstPercent
                      : "CUSTOM"
                  }
                  onChange={(e) => {
                    if (e.target.value !== "CUSTOM") {
                      setGstPercent(Number(e.target.value));
                    }
                  }}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-950 focus:border-amber-500 focus:outline-none"
                >
                  {GST_PRESETS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                  <option value="CUSTOM">Custom %</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={gstPercent}
                  onChange={(e) =>
                    setGstPercent(
                      Math.min(100, Math.max(0, Number(e.target.value) || 0))
                    )
                  }
                  aria-label="Custom GST percentage"
                  className="w-20 rounded-lg border border-slate-300 px-2.5 py-2 text-right font-mono text-xs font-bold text-navy-950 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Terms &amp; Conditions / Stage Payment Schedule
            </label>
            <textarea
              rows={5}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs leading-relaxed text-navy-950 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Live Totals & Quick Actions Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-navy-800 bg-obsidian p-6 text-white shadow-architectural-xl lg:col-span-5">
          <div className="space-y-4">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-400">
                Financial Summary
              </span>
              <h3 className="mt-1 font-display text-xl font-bold text-white">
                Quotation Totals
              </h3>
            </div>

            <div className="space-y-3 border-y border-white/10 py-4 text-sm">
              <div className="flex items-center justify-between text-slate-300">
                <span>BOQ Subtotal</span>
                <span className="font-mono font-bold text-white">
                  {formatIndianRupees(totals.subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between text-emerald-300">
                <span>
                  Discount{" "}
                  {discountMode === "PERCENT" && discountValue > 0
                    ? `(${discountValue}%)`
                    : ""}
                </span>
                <span className="font-mono font-semibold">
                  -{formatIndianRupees(totals.discountAmount)}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span>
                  {gstPercent > 0
                    ? `GST (${gstPercent}%)`
                    : "GST (0% — Exclusive of GST)"}
                </span>
                <span className="font-mono font-semibold text-white">
                  {formatIndianRupees(totals.gstAmount)}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="font-display text-sm font-bold uppercase tracking-wider text-amber-300">
                Grand Total
              </span>
              <span className="font-display text-3xl font-extrabold text-amber-400">
                {formatIndianRupees(totals.grandTotal)}
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExportPdf}
                disabled={exportingType !== null}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-3 font-display text-xs font-bold text-navy-950 hover:bg-amber-400 disabled:opacity-60 transition"
              >
                {exportingType === "PDF" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                <span>Download as PDF</span>
              </button>

              <button
                type="button"
                onClick={handleExportPng}
                disabled={exportingType !== null}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-3 font-display text-xs font-bold text-amber-300 hover:bg-amber-500/25 disabled:opacity-60 transition"
              >
                {exportingType === "PNG" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImageDown className="h-4 w-4" />
                )}
                <span>Save as Image</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSubmitQuoteRequest}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-display text-xs font-bold text-navy-950 hover:bg-amber-100 transition"
            >
              <Send className="h-4 w-4 text-amber-600" />
              <span>Submit Quote Request to Engineering Desk</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Branded A4 Quotation Sheet Preview */}
      {showSheetPreview && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-100 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-700">
                Print-Ready A4 Document Preview
              </span>
              <h3 className="font-display text-base font-bold text-navy-950">
                Surbhi Constructions Official Quotation Sheet
              </h3>
            </div>
            <span className="rounded-full bg-white px-3 py-1 font-mono text-[11px] font-semibold text-slate-600 shadow-sm">
              Exports exact layout below &rarr; quotation.pdf / quotation.png
            </span>
          </div>

          <div className="overflow-x-auto pb-2">
            <QuotationSheetPreview {...sheetProps} />
          </div>
        </div>
      )}

      {/* Dedicated full-width 794px A4 export target (always mounted at 1:1 scale even on mobile or when preview collapsed) */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: "-10000px",
          top: 0,
          width: "794px",
          pointerEvents: "none",
          zIndex: -1,
        }}
      >
        <QuotationSheetPreview ref={exportSheetRef} {...sheetProps} />
      </div>
    </div>
  );
}
