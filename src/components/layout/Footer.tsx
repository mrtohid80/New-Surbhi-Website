"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  ChevronRight,
  FileDown,
  Instagram,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { COMPANY_INFO, SERVICES_LIST } from "@/lib/company";

export function Footer() {
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer className="bg-obsidian text-slate-300 border-t border-white/10 pb-20 lg:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 overflow-hidden rounded-lg border border-amber-500/40 bg-black">
                  <Image
                    src={COMPANY_INFO.logoPath}
                    alt={COMPANY_INFO.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="font-display text-base font-extrabold text-white tracking-tight">
                    SURBHI <span className="text-amber-400">CONSTRUCTIONS</span>
                  </p>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400/90">
                    PVT. LTD. &bull; {COMPANY_INFO.establishedBadge}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-400">
                Premier civil engineering, turnkey residential &amp; commercial
                building, and industrial PEB contracting firm serving Solapur and
                Maharashtra with precision and structural integrity.
              </p>

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                  BIS &amp; NBC Standards
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200">
                  <Building2 className="h-3.5 w-3.5 text-amber-400" />
                  5-Year Warranty
                </span>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <a
                  href={COMPANY_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-amber-500 hover:text-amber-400 transition"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href={COMPANY_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-emerald-500 hover:text-emerald-400 transition"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
                <a
                  href={COMPANY_INFO.emailHref}
                  aria-label="Email Surbhi Constructions"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-amber-500 hover:text-amber-400 transition"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h4 className="mb-4 font-display text-xs font-bold uppercase tracking-widest text-white">
                Platform
              </h4>
              <ul className="space-y-2.5 text-sm">
                {[
                  { href: "/", label: "Home Overview" },
                  { href: "/projects", label: "Project Portfolio" },
                  { href: "/estimate", label: "Cost Estimator" },
                  { href: "/track", label: "Track Your Project" },
                  { href: "/careers", label: "Careers & Vendors" },
                  { href: "/#before-after", label: "Transformations" },
                  { href: "/#faq", label: "Engineering FAQs" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-1.5 text-slate-400 hover:text-amber-400 transition"
                    >
                      <ChevronRight className="h-3.5 w-3.5 text-amber-500/70" />
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div className="lg:col-span-3">
              <h4 className="mb-4 font-display text-xs font-bold uppercase tracking-widest text-white">
                Core Capabilities
              </h4>
              <ul className="space-y-2.5 text-sm">
                {SERVICES_LIST.map((svc) => (
                  <li key={svc.id}>
                    <Link
                      href="/#services"
                      className="inline-flex items-center gap-1.5 text-slate-400 hover:text-amber-400 transition"
                    >
                      <ChevronRight className="h-3.5 w-3.5 text-amber-500/70" />
                      <span>{svc.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Registered Office & Corporate PDF */}
            <div className="lg:col-span-3 space-y-4">
              <h4 className="font-display text-xs font-bold uppercase tracking-widest text-white">
                Corporate Dossier &amp; HQ
              </h4>
              <p className="text-xs leading-relaxed text-slate-400">
                Download our official corporate profile and engineering
                capability brochure in PDF format.
              </p>
              <a
                href="/api/brochure"
                download
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 font-display text-xs font-bold uppercase tracking-wider text-navy-950 hover:bg-amber-400 transition"
              >
                <FileDown className="h-4 w-4" />
                <span>Download Company PDF</span>
              </a>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-xs space-y-2">
                <p className="font-display font-bold text-white">
                  Registered Head Office
                </p>
                <p className="flex items-start gap-2 text-slate-300">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>{COMPANY_INFO.address}</span>
                </p>
                <p className="flex items-center gap-2 text-slate-300">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <a href={COMPANY_INFO.phoneHref} className="hover:text-white">
                    {COMPANY_INFO.phone}
                  </a>
                </p>
                <p className="flex items-center gap-2 text-slate-300">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <a href={COMPANY_INFO.emailHref} className="hover:text-white">
                    {COMPANY_INFO.email}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-white/10 bg-[#03070E]">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:px-6">
            <p>
              &copy; {currentYear}{" "}
              <strong className="text-white">{COMPANY_INFO.name}</strong> All
              Rights Reserved. Solapur, Maharashtra.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setLegalModalOpen(true)}
                className="hover:text-amber-400 transition"
              >
                Privacy Policy &amp; Terms
              </button>
              <span className="text-white/20">|</span>
              <Link href="/track" className="hover:text-amber-400 transition">
                Client Site Tracker
              </Link>
              <span className="text-white/20">|</span>
              <Link
                href="/admin"
                prefetch={true}
                aria-label="Admin Portal"
                className="inline-flex items-center gap-1.5 text-slate-400 hover:text-amber-400 transition"
              >
                <Lock className="h-3 w-3" />
                <span>Admin Portal</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Privacy & Contracting Terms Modal */}
      <AnimatePresence>
        {legalModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLegalModalOpen(false)}
            className="fixed inset-0 z-[1500] flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-700 shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setLegalModalOpen(false)}
                aria-label="Close legal modal"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
              <h3 className="font-display text-xl font-bold text-navy-950">
                Privacy Policy &amp; Contracting Terms
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {COMPANY_INFO.name} &bull; Solapur, Maharashtra
              </p>

              <div className="mt-5 space-y-4 text-sm leading-relaxed">
                <div>
                  <h4 className="font-display font-bold text-navy-900">
                    1. Project Information &amp; Drawings Confidentiality
                  </h4>
                  <p className="mt-1 text-slate-600">
                    Plot dimensions, structural drawings, site PDFs, and contact
                    information submitted via quote forms or career/vendor
                    registrations are used strictly for engineering estimation,
                    site inspections, and contracting communication. We never sell
                    or distribute client records to third parties.
                  </p>
                </div>
                <div>
                  <h4 className="font-display font-bold text-navy-900">
                    2. Regulatory &amp; Structural Code Compliance
                  </h4>
                  <p className="mt-1 text-slate-600">
                    All RCC, steel, and civil engineering works comply with Bureau
                    of Indian Standards (BIS), National Building Code (NBC), and
                    Solapur / Maharashtra municipal development norms.
                  </p>
                </div>
                <div>
                  <h4 className="font-display font-bold text-navy-900">
                    3. 5-Year Structural Warranty
                  </h4>
                  <p className="mt-1 text-slate-600">
                    Turnkey contracts executed by {COMPANY_INFO.name} carry a
                    5-year structural warranty covering RCC load-bearing elements
                    and foundation integrity under specified occupancy conditions.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
