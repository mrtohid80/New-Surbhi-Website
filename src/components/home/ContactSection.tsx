"use client";

import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { COMPANY_INFO } from "@/lib/company";
import { Reveal } from "@/components/motion/MotionPrimitives";
import { SmartQuoteForm } from "@/components/quote/SmartQuoteForm";

export function ContactSection() {
  return (
    <section id="contact" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-800">
            Get In Touch
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
            Let&apos;s Build Something{" "}
            <span className="text-amber-600">Remarkable Together</span>
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Visit our Solapur headquarters or submit your project scope below
            for an engineering consultation and itemized BOQ within 24 hours.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Office Info & Interactive Google Map */}
          <Reveal className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-navy-800 bg-obsidian p-6 text-white shadow-architectural-xl sm:p-8">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Corporate Office — Solapur
                </h3>
                <p className="mt-1.5 text-xs text-slate-300">
                  Meet our civil engineers in person for plan reviews and site
                  feasibility consultations.
                </p>

                <div className="mt-6 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-1 h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <p className="font-semibold text-white">
                        {COMPANY_INFO.name}
                      </p>
                      <p className="text-xs text-slate-300">
                        {COMPANY_INFO.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="mt-1 h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <p className="font-semibold text-white">
                        Engineering Desk
                      </p>
                      <a
                        href={COMPANY_INFO.phoneHref}
                        className="text-xs text-amber-300 hover:underline"
                      >
                        {COMPANY_INFO.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="mt-1 h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <p className="font-semibold text-white">Email</p>
                      <a
                        href={COMPANY_INFO.emailHref}
                        className="text-xs text-slate-300 hover:text-white"
                      >
                        {COMPANY_INFO.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="mt-1 h-4 w-4 shrink-0 text-amber-400" />
                    <div className="text-xs text-slate-300">
                      <p>{COMPANY_INFO.operatingHours}</p>
                      <p className="text-slate-400">{COMPANY_INFO.sundayNote}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <div className="overflow-hidden rounded-xl border border-white/15 bg-navy-950">
                  <iframe
                    title="Surbhi Constructions Corporate Office Location in Solapur"
                    src={COMPANY_INFO.mapEmbedUrl}
                    width="100%"
                    height="220"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="w-full border-0"
                  />
                </div>
                <a
                  href={COMPANY_INFO.mapExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300"
                >
                  <span>Open Directions in Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* Right Smart Multi-Step Quote Form */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-surface-muted p-6 shadow-architectural sm:p-8">
              <div className="mb-6">
                <h3 className="font-display text-xl font-bold text-navy-950">
                  Smart Quote &amp; Consultation Desk
                </h3>
                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  Complete the 3-step consultation form and optionally attach
                  your plot sketch or architectural PDF.
                </p>
              </div>
              <SmartQuoteForm />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
