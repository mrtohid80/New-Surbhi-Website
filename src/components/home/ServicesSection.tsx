"use client";

import {
  ArrowRight,
  Building2,
  Check,
  ClipboardCheck,
  Factory,
  Hammer,
  Home,
  Layers,
  PaintBucket,
  Route,
} from "lucide-react";
import { SERVICES_LIST } from "@/lib/company";
import { Reveal } from "@/components/motion/MotionPrimitives";
import { useQuoteModal } from "@/components/quote/QuoteContext";

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  residential: Home,
  commercial: Building2,
  industrial: Factory,
  renovation: Hammer,
  civil: Route,
  structural: Layers,
  interior: PaintBucket,
  management: ClipboardCheck,
};

export function ServicesSection() {
  const { openQuoteModal } = useQuoteModal();

  return (
    <section
      id="services"
      className="blueprint-grid-light bg-surface-muted py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-800">
            Comprehensive Capabilities
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
            Specialized Construction{" "}
            <span className="text-amber-600">Services</span>
          </h2>
          <p className="mt-3 text-base text-slate-600">
            From deep civil foundations to turnkey architectural interiors, we
            deliver single-point accountability across every building discipline.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {SERVICES_LIST.map((svc, idx) => {
            const Icon = SERVICE_ICONS[svc.id] || Building2;
            return (
              <Reveal key={svc.id} delay={idx * 0.04}>
                <div className="group relative flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-400 hover:shadow-architectural-lg">
                  <div>
                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-amber-400 transition group-hover:bg-amber-500 group-hover:text-navy-950">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-400 group-hover:text-amber-600">
                        {svc.number}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-navy-950">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {svc.description}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4">
                      {svc.points.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2 text-xs font-medium text-slate-700"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openQuoteModal({
                        serviceType: svc.title,
                        projectType: svc.category,
                      })
                    }
                    className="mt-6 inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-navy-900 hover:text-amber-600 transition"
                  >
                    <span>Enquire Service</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-navy-800 bg-obsidian p-7 text-white shadow-architectural-lg sm:flex-row sm:items-center sm:p-9">
          <div>
            <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
              Need a Custom Civil or Structural Proposal?
            </h3>
            <p className="mt-1 text-sm text-slate-300">
              Share your site drawings with our Solapur engineering team for a
              detailed feasibility review &amp; itemized BOQ.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openQuoteModal()}
            className="shrink-0 rounded-xl bg-amber-500 px-6 py-3.5 font-display text-sm font-bold text-navy-950 hover:bg-amber-400 transition"
          >
            Request Engineering Consultation
          </button>
        </Reveal>
      </div>
    </section>
  );
}
