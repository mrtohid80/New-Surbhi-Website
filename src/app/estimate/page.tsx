import type { Metadata } from "next";
import { CostEstimatorWizard } from "@/components/estimator/CostEstimatorWizard";
import { COMPANY_INFO, TRUST_STANDARDS } from "@/lib/company";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Construction Cost Estimator",
  description: `Calculate turnkey residential, commercial, and industrial construction cost breakdowns in Solapur & Maharashtra with ${COMPANY_INFO.name}.`,
};

export default function EstimatePage() {
  return (
    <div className="bg-surface-muted min-h-screen pb-20">
      <section className="relative overflow-hidden bg-obsidian py-16 text-white">
        <div className="blueprint-grid-bg pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-300">
            Turnkey BOQ Estimation Tool
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Construction{" "}
            <span className="text-amber-400">Cost Estimator</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Configure your project discipline, built-up area, number of floors,
            and specification grade to generate a transparent breakdown and lock
            your estimate directly into a consultation request.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <CostEstimatorWizard />

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_STANDARDS.map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-display text-sm font-bold text-navy-950">
                  {item.label}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
