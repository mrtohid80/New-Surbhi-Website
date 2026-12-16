"use client";

import {
  Award,
  CheckCircle2,
  Clock,
  HardHat,
  Scale,
  Smile,
  UserCheck,
} from "lucide-react";
import { HOW_WE_BUILD_STEPS, WHY_CHOOSE_US } from "@/lib/company";
import { Reveal } from "@/components/motion/MotionPrimitives";

const WHY_ICONS = [Award, UserCheck, Clock, Scale, HardHat, Smile];

export function WhyChooseUsSection() {
  return (
    <section id="why-us" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-800">
            The Surbhi Advantage
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
            Why Homeowners &amp; Businesses{" "}
            <span className="text-amber-600">Trust Surbhi</span>
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Precision material engineering combined with old-school commitments
            to transparency, punctuality, and safety.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((item, idx) => {
            const Icon = WHY_ICONS[idx] || Award;
            return (
              <Reveal key={item.title} delay={idx * 0.05}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-surface-muted p-6 transition hover:border-amber-400 hover:bg-white hover:shadow-architectural">
                  <div>
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-amber-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-navy-950">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-200/80">
                    <span className="inline-block rounded-full bg-amber-100 px-3 py-1 font-mono text-[11px] font-bold text-amber-900">
                      {item.tag}
                    </span>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HowWeBuildSection() {
  return (
    <section
      id="process"
      className="relative overflow-hidden bg-obsidian py-20 text-white sm:py-24"
    >
      <div className="blueprint-grid-bg pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-300">
            How We Build
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Our 5-Step{" "}
            <span className="text-amber-400">Turnkey Execution Process</span>
          </h2>
          <p className="mt-3 text-sm text-slate-300 sm:text-base">
            Every build moves cleanly through five audited milestones from first
            soil inspection to 5-year structural warranty handover.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
          {HOW_WE_BUILD_STEPS.map((item, idx) => (
            <Reveal key={item.step} delay={idx * 0.06}>
              <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur transition hover:border-amber-400/50 hover:bg-white/[0.07]">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 font-mono text-sm font-extrabold text-navy-950">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {item.description}
                  </p>
                </div>
                <div className="mt-5 flex items-start gap-2 border-t border-white/10 pt-4 text-[11px] font-semibold text-amber-300">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{item.deliverable}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
