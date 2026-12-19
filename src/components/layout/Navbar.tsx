"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  Calculator,
  ChevronDown,
  Clock,
  Compass,
  FileSignature,
  Lock,
  Mail,
  MapPin,
  Menu,
  Phone,
  Radar,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { COMPANY_INFO, SERVICES_LIST } from "@/lib/company";
import { useQuoteModal } from "@/components/quote/QuoteContext";

export function Navbar() {
  const pathname = usePathname();
  const { openQuoteModal } = useQuoteModal();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"services" | "projects" | null>(
    null
  );

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Top Architectural Info Strip */}
      <div className="hidden border-b border-white/10 bg-obsidian text-xs text-slate-300 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-amber-400 font-medium">
              <ShieldCheck className="h-3.5 w-3.5" />
              BIS &amp; NBC Code Compliant Engineering
            </span>
            <span className="text-white/20">|</span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              {COMPANY_INFO.shortAddress}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a
              href={COMPANY_INFO.phoneHref}
              className="inline-flex items-center gap-1.5 hover:text-amber-400 transition"
            >
              <Phone className="h-3.5 w-3.5 text-amber-400" />
              <span>{COMPANY_INFO.phone}</span>
            </a>
            <a
              href={COMPANY_INFO.emailHref}
              className="inline-flex items-center gap-1.5 hover:text-amber-400 transition"
            >
              <Mail className="h-3.5 w-3.5 text-amber-400" />
              <span>{COMPANY_INFO.email}</span>
            </a>
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              <span>{COMPANY_INFO.operatingHours}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Glassmorphic Header */}
      <header
        className={`sticky top-0 z-[1000] w-full border-b transition-all duration-300 ${
          isScrolled
            ? "border-slate-200/90 bg-white/95 shadow-architectural backdrop-blur-md"
            : "border-slate-200/70 bg-white/90 backdrop-blur-md"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between px-4 transition-all duration-300 sm:px-6 ${
            isScrolled ? "h-16" : "h-20"
          }`}
        >
          {/* Logo Mark */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-amber-500/40 bg-obsidian shadow-sm transition group-hover:border-amber-500">
              <Image
                src={COMPANY_INFO.logoPath}
                alt="Surbhi Constructions Pvt. Ltd. Logo"
                fill
                sizes="44px"
                className="object-cover"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-base font-extrabold tracking-tight text-navy-950 sm:text-lg leading-none">
                SURBHI <span className="text-amber-600">CONSTRUCTIONS</span>
              </span>
              <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                PVT. LTD. &bull; BUILDERS &amp; ENGINEERS
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            <Link
              href="/"
              className={`rounded-lg px-3 py-2 font-display text-sm font-semibold transition ${
                pathname === "/"
                  ? "text-amber-600"
                  : "text-slate-700 hover:bg-slate-100 hover:text-navy-950"
              }`}
            >
              Home
            </Link>

            {/* Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("services")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown(openDropdown === "services" ? null : "services")
                }
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 font-display text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-navy-950 transition"
              >
                <span>Services</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              <AnimatePresence>
                {openDropdown === "services" && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full w-80 pt-2"
                  >
                    <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-architectural-lg">
                      {SERVICES_LIST.slice(0, 6).map((svc) => (
                        <Link
                          key={svc.id}
                          href="/#services"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 rounded-lg px-3 py-2.5 hover:bg-slate-50 transition"
                        >
                          <span className="font-mono text-xs font-bold text-amber-600 mt-0.5">
                            {svc.number}
                          </span>
                          <div>
                            <p className="font-display text-xs font-bold text-navy-950">
                              {svc.title}
                            </p>
                            <p className="line-clamp-1 text-[11px] text-slate-500">
                              {svc.points[0]}
                            </p>
                          </div>
                        </Link>
                      ))}
                      <div className="mt-1 border-t border-slate-100 pt-1.5">
                        <Link
                          href="/#services"
                          onClick={() => setOpenDropdown(null)}
                          className="block rounded-lg px-3 py-2 text-center text-xs font-bold text-amber-600 hover:bg-amber-50"
                        >
                          Explore All 8 Disciplines &rarr;
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Projects Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("projects")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <Link
                href="/projects"
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 font-display text-sm font-semibold transition ${
                  pathname.startsWith("/projects")
                    ? "text-amber-600"
                    : "text-slate-700 hover:bg-slate-100 hover:text-navy-950"
                }`}
              >
                <span>Projects</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </Link>

              <AnimatePresence>
                {openDropdown === "projects" && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full w-64 pt-2"
                  >
                    <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-architectural-lg">
                      <Link
                        href="/projects"
                        onClick={() => setOpenDropdown(null)}
                        className="block rounded-lg px-3 py-2 text-xs font-bold text-navy-950 hover:bg-slate-50"
                      >
                        All Portfolio Case Studies
                      </Link>
                      <Link
                        href="/projects?category=RESIDENTIAL"
                        onClick={() => setOpenDropdown(null)}
                        className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Luxury Villas &amp; Residential
                      </Link>
                      <Link
                        href="/projects?category=COMMERCIAL"
                        onClick={() => setOpenDropdown(null)}
                        className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Commercial Towers
                      </Link>
                      <Link
                        href="/projects?category=INDUSTRIAL"
                        onClick={() => setOpenDropdown(null)}
                        className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Industrial &amp; PEB Warehouses
                      </Link>
                      <Link
                        href="/projects?category=INTERIOR"
                        onClick={() => setOpenDropdown(null)}
                        className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Interior &amp; Turnkey Finishing
                      </Link>
                      <Link
                        href="/#before-after"
                        onClick={() => setOpenDropdown(null)}
                        className="block rounded-lg px-3 py-2 text-xs font-medium text-amber-700 hover:bg-amber-50"
                      >
                        Before &amp; After Transformations
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/estimate"
              className={`rounded-lg px-3 py-2 font-display text-sm font-semibold transition ${
                pathname === "/estimate"
                  ? "text-amber-600"
                  : "text-slate-700 hover:bg-slate-100 hover:text-navy-950"
              }`}
            >
              Cost Estimator
            </Link>

            <Link
              href="/track"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-display text-sm font-semibold transition ${
                pathname === "/track"
                  ? "text-amber-600"
                  : "text-slate-700 hover:bg-slate-100 hover:text-navy-950"
              }`}
            >
              <Radar className="h-3.5 w-3.5 text-amber-500" />
              <span>Track Site</span>
            </Link>

            <Link
              href="/careers"
              className={`rounded-lg px-3 py-2 font-display text-sm font-semibold transition ${
                pathname === "/careers"
                  ? "text-amber-600"
                  : "text-slate-700 hover:bg-slate-100 hover:text-navy-950"
              }`}
            >
              Careers &amp; Vendors
            </Link>

            <Link
              href="/#contact"
              className="rounded-lg px-3 py-2 font-display text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-navy-950 transition"
            >
              Contact
            </Link>
          </nav>

          {/* Right CTA & Mobile Drawer Button */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => openQuoteModal()}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-navy-950 shadow-sm hover:from-amber-400 hover:to-amber-500 transition"
            >
              <FileSignature className="h-4 w-4" />
              <span>Request Quote</span>
            </button>

            <Link
              href="/admin"
              prefetch={true}
              title="Admin Portal"
              aria-label="Admin Portal"
              className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-amber-500 hover:bg-amber-50 hover:text-amber-600 transition"
            >
              <Lock className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-navy-950 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: "-100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "-100%" }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 top-16 z-[990] flex flex-col justify-between overflow-y-auto bg-obsidian p-6 text-white lg:hidden"
          >
            <div className="space-y-1.5">
              {[
                { href: "/", label: "Home Overview", icon: Building2 },
                { href: "/projects", label: "Project Portfolio", icon: Compass },
                { href: "/estimate", label: "Cost Estimator", icon: Calculator },
                { href: "/track", label: "Client Progress Tracker", icon: Radar },
                { href: "/careers", label: "Careers & Vendors", icon: Users },
                { href: "/#services", label: "Construction Services", icon: ShieldCheck },
                { href: "/#contact", label: "Solapur Office & Contact", icon: MapPin },
                { href: "/admin", label: "Admin Portal", icon: Lock },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={item.href === "/admin" ? true : undefined}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3.5 rounded-xl px-4 py-3.5 font-display text-base font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition"
                  >
                    <Icon className="h-5 w-5 text-amber-400" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-8 space-y-3 border-t border-white/10 pt-6 pb-14">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openQuoteModal();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3.5 font-display text-sm font-bold text-navy-950"
              >
                <Calculator className="h-4 w-4" />
                <span>Request Instant Estimate</span>
              </button>
              <a
                href={COMPANY_INFO.phoneHref}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3.5 font-display text-sm font-semibold text-white"
              >
                <Phone className="h-4 w-4 text-amber-400" />
                <span>Call Direct: {COMPANY_INFO.phone}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
