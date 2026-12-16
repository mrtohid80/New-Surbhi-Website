"use client";

import {
  CheckCircle2,
  Eye,
  FileDown,
  Handshake,
  ShieldCheck,
  Target,
  UserCheck,
} from "lucide-react";
import { COMPANY_INFO, TRUST_STANDARDS } from "@/lib/company";
import { Reveal } from "@/components/motion/MotionPrimitives";
import { useQuoteModal } from "@/components/quote/QuoteContext";

export function TrustStrip() {
  return (
    <div className="border-b border-slate-200 bg-surface-muted py-5">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 lg:grid-cols-4">
        {TRUST_STANDARDS.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm"
          >
            <ShieldCheck className="h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-display text-xs font-bold text-navy-950 sm:text-sm">
                {item.label}
              </p>
              <p className="text-[11px] text-slate-500">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AboutSection() {
  const { openQuoteModal } = useQuoteModal();

  const highlights = [
    {
      title: "Turnkey Execution",
      desc: "End-to-end delivery from soil testing and architectural sanctions to occupancy.",
    },
    {
      title: "Earthquake-Resistant Engineering",
      desc: "Strict adherence to Bureau of Indian Standards (BIS) & NBC seismic codes.",
    },
    {
      title: "Zero Cost Overruns",
      desc: "Transparent itemized Bill of Quantities (BOQ) with locked material brands.",
    },
    {
      title: "Environmental Stewardship",
      desc: "Rainwater harvesting integration, site dust mitigation, and lean material planning.",
    },
  ];

  return (
    <section id="about" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-800">
            About Surbhi Constructions
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
            Built on Foundations of{" "}
            <span className="text-amber-600">Engineering Mastery</span> &amp;
            Integrity
          </h2>
          <p className="mt-4 text-base text-slate-600 sm:text-lg">
            Established in 2020 in Solapur, {COMPANY_INFO.name} has rapidly
            become a trusted residential, commercial, and industrial civil
            contracting partner across Maharashtra.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Story & Checklist */}
          <Reveal className="lg:col-span-6 space-y-6">
            <h3 className="font-display text-2xl font-bold text-navy-950">
              Engineering Skylines &amp; Homes Across Solapur &amp; Maharashtra
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              From foundational excavation to final architectural illumination,{" "}
              <strong className="text-navy-950">{COMPANY_INFO.name}</strong>{" "}
              unites structural safety calculations, seasoned site engineers, and
              contemporary architectural craft.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Whether delivering bespoke luxury villas, Grade-A commercial hubs,
              or high-bay PEB warehouses, every project is tracked milestone by
              milestone with laboratory-tested concrete cubes and complete client
              transparency.
            </p>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              {highlights.map((h) => (
                <div
                  key={h.title}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-surface-muted p-4"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-display text-sm font-bold text-navy-950">
                      {h.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {h.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => openQuoteModal()}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 font-display text-sm font-semibold text-white hover:bg-navy-800 transition"
              >
                <Handshake className="h-4 w-4 text-amber-400" />
                <span>Partner With Us</span>
              </button>
              <a
                href="/api/brochure"
                download
                className="inline-flex items-center gap-2 rounded-xl border border-navy-900 px-5 py-3 font-display text-sm font-semibold text-navy-900 hover:bg-navy-900 hover:text-white transition"
              >
                <FileDown className="h-4 w-4" />
                <span>Download Company PDF</span>
              </a>
            </div>
          </Reveal>

          {/* Right Vision, Mission & Executive Note */}
          <Reveal delay={0.1} className="lg:col-span-6 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-surface-muted p-6 shadow-sm">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-amber-400">
                  <Eye className="h-5 w-5" />
                </div>
                <h4 className="font-display text-lg font-bold text-navy-950">
                  Our Vision
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  To be Maharashtra&apos;s most trusted construction powerhouse,
                  setting regional benchmarks in structural durability,
                  transparent billing, and timeless architecture.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-surface-muted p-6 shadow-sm">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-navy-950">
                  <Target className="h-5 w-5" />
                </div>
                <h4 className="font-display text-lg font-bold text-navy-950">
                  Our Mission
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  To consistently deliver high-caliber builds with strict
                  craftsmanship, live client tracker clarity, zero-accident site
                  protocols, and punctual handovers.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-navy-800 bg-gradient-to-br from-obsidian to-navy-900 p-6 text-white shadow-architectural-lg sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-400">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h5 className="font-display text-base font-bold text-white">
                    Executive Management Note
                  </h5>
                  <p className="text-xs text-amber-300">
                    Leadership &amp; Technical Governance
                  </p>
                </div>
              </div>
              <blockquote className="mt-4 border-l-2 border-amber-500 pl-4 text-sm italic leading-relaxed text-slate-200">
                &ldquo;Construction is not merely assembling concrete and steel;
                it is engineering a space where families thrive, businesses
                expand, and futures are secured. At Surbhi Constructions, our
                word is as unyielding as our concrete.&rdquo;
              </blockquote>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-white">
                  Board of Directors
                </span>
                <span>{COMPANY_INFO.name}</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
