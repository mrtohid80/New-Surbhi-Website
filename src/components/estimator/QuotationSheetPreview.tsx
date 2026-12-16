"use client";

import React from "react";
import { COMPANY_INFO } from "@/lib/company";
import {
  formatFloorLabel,
  formatIndianRupees,
  type BoqLineItem,
  type DiscountMode,
  type QuotationTotals,
} from "@/lib/quotation";

export interface QuotationSheetProps {
  quotationNumber: string;
  quotationDate: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  projectTitle: string;
  siteLocation: string;
  constructionTypeLabel: string;
  gradeLabel: string;
  builtUpAreaSqFt: number;
  floors: number;
  baseRatePerSqFt: number;
  items: BoqLineItem[];
  discountMode: DiscountMode;
  discountValue: number;
  gstPercent: number;
  totals: QuotationTotals;
  terms: string;
  logoSrc: string;
}

export const QuotationSheetPreview = React.forwardRef<
  HTMLDivElement,
  QuotationSheetProps
>(function QuotationSheetPreview(props, ref) {
  const {
    quotationNumber,
    quotationDate,
    clientName,
    clientPhone,
    clientEmail,
    projectTitle,
    siteLocation,
    constructionTypeLabel,
    gradeLabel,
    builtUpAreaSqFt,
    floors,
    baseRatePerSqFt,
    items,
    discountMode,
    discountValue,
    gstPercent,
    totals,
    terms,
    logoSrc,
  } = props;

  const formattedDate = quotationDate
    ? new Date(`${quotationDate}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-IN");

  return (
    <div
      ref={ref}
      style={{
        width: "794px",
        backgroundColor: "#FFFFFF",
        color: "#0B1E36",
        fontFamily: "var(--font-sans), system-ui, -apple-system, sans-serif",
      }}
      className="mx-auto border border-slate-200 bg-white text-[#0B1E36] shadow-sm"
    >
      {/* Top Gold Accent Bar */}
      <div style={{ height: "6px", backgroundColor: "#D97706" }} />

      {/* Branded Company Header */}
      <div
        style={{ backgroundColor: "#0B1E36", color: "#FFFFFF" }}
        className="flex items-start justify-between gap-6 px-8 py-6"
      >
        <div className="flex items-start gap-4">
          <div
            style={{
              width: "64px",
              height: "64px",
              border: "2px solid #D97706",
              backgroundColor: "#050B14",
            }}
            className="shrink-0 overflow-hidden rounded-xl"
          >
            {/* Standard img ensures clean html-to-image canvas rendering */}
            <img
              src={logoSrc}
              alt={COMPANY_INFO.name}
              crossOrigin="anonymous"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <div>
            <p
              style={{ color: "#F59E0B" }}
              className="text-[10px] font-bold uppercase tracking-[0.2em]"
            >
              Builders &amp; Civil Engineers &bull; ESTD. 2020
            </p>
            <h2 className="mt-0.5 font-display text-xl font-extrabold tracking-tight text-white">
              SURBHI CONSTRUCTIONS PVT. LTD.
            </h2>
            <p className="mt-1 text-[11px] text-slate-300">
              {COMPANY_INFO.address}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              Phone: <strong className="text-white">{COMPANY_INFO.phone}</strong>{" "}
              &nbsp;|&nbsp; Email:{" "}
              <strong className="text-white">{COMPANY_INFO.email}</strong>
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <span
            style={{ backgroundColor: "#D97706", color: "#FFFFFF" }}
            className="inline-block rounded-md px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest"
          >
            Cost Quotation
          </span>
          <div className="mt-2.5 space-y-0.5 text-xs">
            <p className="text-slate-300">
              Ref No:{" "}
              <strong className="font-mono text-white">
                {quotationNumber || "SC-QT-2026-101"}
              </strong>
            </p>
            <p className="text-slate-300">
              Date: <strong className="text-white">{formattedDate}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Body Padding */}
      <div className="space-y-6 px-8 py-6">
        {/* Client & Project Meta Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div
            style={{ borderColor: "#E2E8F0", backgroundColor: "#F8FAFC" }}
            className="rounded-xl border p-4"
          >
            <p
              style={{ color: "#D97706" }}
              className="text-[10px] font-extrabold uppercase tracking-widest"
            >
              Prepared For (Client)
            </p>
            <p className="mt-1.5 font-display text-sm font-bold text-[#0B1E36]">
              {clientName.trim() || "Valued Client"}
            </p>
            {clientPhone.trim() && (
              <p className="mt-0.5 text-xs text-slate-600">
                Phone: {clientPhone.trim()}
              </p>
            )}
            {clientEmail.trim() && (
              <p className="mt-0.5 text-xs text-slate-600">
                Email: {clientEmail.trim()}
              </p>
            )}
            <p className="mt-1.5 text-xs text-slate-600">
              Site Location:{" "}
              <strong className="text-[#0B1E36]">
                {siteLocation.trim() || "Solapur, Maharashtra"}
              </strong>
            </p>
          </div>

          <div
            style={{ borderColor: "#E2E8F0", backgroundColor: "#F8FAFC" }}
            className="rounded-xl border p-4"
          >
            <p
              style={{ color: "#D97706" }}
              className="text-[10px] font-extrabold uppercase tracking-widest"
            >
              Project Specifications
            </p>
            <p className="mt-1.5 font-display text-sm font-bold text-[#0B1E36]">
              {projectTitle.trim() || `Proposed ${constructionTypeLabel} Build`}
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-600">
              <span>
                Type:{" "}
                <strong className="text-[#0B1E36]">
                  {constructionTypeLabel}
                </strong>
              </span>
              <span>
                Grade: <strong className="text-[#0B1E36]">{gradeLabel}</strong>
              </span>
              <span>
                Area:{" "}
                <strong className="font-mono text-[#0B1E36]">
                  {builtUpAreaSqFt.toLocaleString("en-IN")} Sq. Ft.
                </strong>
              </span>
              <span>
                Floors:{" "}
                <strong className="text-[#0B1E36]">
                  {formatFloorLabel(floors)}
                </strong>
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Base Rate:{" "}
              <strong className="font-mono text-[#0B1E36]">
                {formatIndianRupees(baseRatePerSqFt)} / Sq. Ft.
              </strong>
            </p>
          </div>
        </div>

        {/* Itemized Bill of Quantities Table */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-widest text-[#0B1E36]">
              Itemized Bill of Quantities (BOQ) &amp; Cost Schedule
            </h3>
            <span className="font-mono text-[11px] text-slate-500">
              {items.length} Line Item{items.length === 1 ? "" : "s"}
            </span>
          </div>

          <table className="w-full border-collapse text-xs">
            <thead>
              <tr
                style={{ backgroundColor: "#0B1E36", color: "#FFFFFF" }}
                className="text-left"
              >
                <th className="w-11 border border-[#0B1E36] px-2.5 py-2.5 text-center font-bold">
                  Sr.
                </th>
                <th className="border border-[#0B1E36] px-3 py-2.5 font-bold">
                  Work Description
                </th>
                <th className="w-20 border border-[#0B1E36] px-2.5 py-2.5 text-right font-bold">
                  Qty
                </th>
                <th className="w-20 border border-[#0B1E36] px-2.5 py-2.5 text-center font-bold">
                  Unit
                </th>
                <th className="w-24 border border-[#0B1E36] px-2.5 py-2.5 text-right font-bold">
                  Rate (₹)
                </th>
                <th className="w-28 border border-[#0B1E36] px-3 py-2.5 text-right font-bold">
                  Amount (₹)
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr
                  key={item.id}
                  style={{
                    backgroundColor: idx % 2 === 1 ? "#F8FAFC" : "#FFFFFF",
                  }}
                >
                  <td className="border border-slate-200 px-2.5 py-2 text-center font-mono text-slate-600">
                    {idx + 1}
                  </td>
                  <td className="border border-slate-200 px-3 py-2 font-medium text-[#0B1E36]">
                    {item.description || "Custom Scope Item"}
                  </td>
                  <td className="border border-slate-200 px-2.5 py-2 text-right font-mono text-slate-700">
                    {Number(item.quantity || 0).toLocaleString("en-IN")}
                  </td>
                  <td className="border border-slate-200 px-2.5 py-2 text-center text-slate-700">
                    {item.unit || "LS"}
                  </td>
                  <td className="border border-slate-200 px-2.5 py-2 text-right font-mono text-slate-700">
                    {formatIndianRupees(item.rate)}
                  </td>
                  <td className="border border-slate-200 px-3 py-2 text-right font-mono font-bold text-[#0B1E36]">
                    {formatIndianRupees(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Financial Summary Box */}
        <div className="flex justify-end">
          <div
            style={{ borderColor: "#CBD5E1", backgroundColor: "#F8FAFC" }}
            className="w-80 overflow-hidden rounded-xl border"
          >
            <div className="space-y-2 p-4 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>BOQ Subtotal</span>
                <span className="font-mono font-semibold text-[#0B1E36]">
                  {formatIndianRupees(totals.subtotal)}
                </span>
              </div>

              {totals.discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <span>
                    Discount{" "}
                    {discountMode === "PERCENT" ? `(${discountValue}%)` : ""}
                  </span>
                  <span className="font-mono font-semibold">
                    -{formatIndianRupees(totals.discountAmount)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between text-slate-600">
                <span>
                  {gstPercent > 0
                    ? `GST (${gstPercent}%)`
                    : "GST (0% — Exclusive of GST)"}
                </span>
                <span className="font-mono font-semibold text-[#0B1E36]">
                  {formatIndianRupees(totals.gstAmount)}
                </span>
              </div>
            </div>

            <div
              style={{ backgroundColor: "#0B1E36", color: "#FFFFFF" }}
              className="flex items-center justify-between border-t-2 border-[#D97706] px-4 py-3"
            >
              <span className="font-display text-xs font-bold uppercase tracking-wider text-amber-300">
                Grand Total
              </span>
              <span className="font-mono text-lg font-extrabold text-white">
                {formatIndianRupees(totals.grandTotal)}
              </span>
            </div>
          </div>
        </div>

        {/* Terms & Authorized Signatory Footer */}
        <div className="grid grid-cols-12 gap-6 border-t border-slate-200 pt-5">
          <div className="col-span-8">
            <p
              style={{ color: "#D97706" }}
              className="text-[10px] font-extrabold uppercase tracking-widest"
            >
              Terms, Payment Schedule &amp; Notes
            </p>
            <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-slate-600">
              {terms}
            </p>
          </div>

          <div className="col-span-4 flex flex-col justify-end text-right">
            <div className="border-t border-slate-300 pt-2.5">
              <p className="font-display text-xs font-bold text-[#0B1E36]">
                For {COMPANY_INFO.name}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Authorized Signatory
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navy Accent Footer */}
      <div
        style={{ backgroundColor: "#0B1E36", color: "#CBD5E1" }}
        className="flex items-center justify-between px-8 py-3 text-[10px]"
      >
        <span>{COMPANY_INFO.tagline}</span>
        <span>
          {COMPANY_INFO.phone} &bull; {COMPANY_INFO.email}
        </span>
      </div>
    </div>
  );
});
