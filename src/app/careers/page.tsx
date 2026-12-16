import type { Metadata } from "next";
import { CareersVendorClient } from "@/components/careers/CareersVendorClient";
import { COMPANY_INFO } from "@/lib/company";

export const metadata: Metadata = {
  title: "Careers & Vendor Empanelment",
  description: `Join the civil engineering team or register as an approved construction vendor/subcontractor with ${COMPANY_INFO.name} in Solapur, Maharashtra.`,
};

export default function CareersPage() {
  return (
    <div className="bg-surface-muted min-h-screen pb-20">
      <section className="relative overflow-hidden bg-obsidian py-16 text-white">
        <div className="blueprint-grid-bg pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-300">
            Talent &amp; Supply Partners
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Careers &amp;{" "}
            <span className="text-amber-400">Vendor Empanelment</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Apply for civil engineering roles or register your firm as an
            approved material supplier or specialist subcontractor with{" "}
            {COMPANY_INFO.name}.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <CareersVendorClient />
      </section>
    </div>
  );
}
