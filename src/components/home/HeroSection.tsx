"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Award,
  Building2,
  Calculator,
  Compass,
  HardHat,
  MapPin,
  Radar,
  ShieldCheck,
} from "lucide-react";
import { COMPANY_INFO, HERO_STATS } from "@/lib/company";
import type { HeroShowcaseDTO } from "@/lib/data-service";
import { isUnoptimizedImageUrl } from "@/lib/project-format";
import { DEFAULT_HERO_SHOWCASE } from "@/lib/seed-data";
import { AnimatedCounter, MaskedLine } from "@/components/motion/MotionPrimitives";

function parseHeroStatMetric(
  rawValue: string
): { target: number; suffix: string } | null {
  const match = /^(\d[\d,]*)(.*)$/.exec(rawValue.trim());
  if (!match) return null;
  const parsed = Number(match[1].replace(/,/g, ""));
  if (!Number.isFinite(parsed)) return null;
  return { target: parsed, suffix: match[2] ?? "" };
}

export function HeroSection({
  heroShowcase,
}: {
  heroShowcase?: HeroShowcaseDTO;
}) {
  const hero = heroShowcase ?? {
    ...DEFAULT_HERO_SHOWCASE,
    updatedAt: "",
  };
  const heroRef = useRef<HTMLElement | null>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative overflow-hidden bg-obsidian text-white"
    >
      {/* Parallax Architectural Backdrop */}
      <motion.div
        style={shouldReduce ? undefined : { y: bgY }}
        className="pointer-events-none absolute inset-0"
      >
        <Image
          src="/images/gallery-commercial.jpg"
          alt="Surbhi Constructions Architectural Backdrop"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-25 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-obsidian via-navy-950/92 to-navy-900/85" />
        <div className="blueprint-grid-bg absolute inset-0 opacity-75" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 lg:pb-16 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-amber-300"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
              </span>
              <span>
                {COMPANY_INFO.establishedBadge} &bull; Solapur &amp; Maharashtra
              </span>
            </motion.div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.06]">
              <MaskedLine delay={0.05}>Building Quality.</MaskedLine>
              <MaskedLine
                delay={0.16}
                className="bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400 bg-clip-text text-transparent"
              >
                Creating Trust.
              </MaskedLine>
            </h1>

            <motion.p
              initial={shouldReduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
            >
              At <strong className="text-white">{COMPANY_INFO.name}</strong>, we
              engineer enduring residential villas, multi-storey commercial
              developments, and heavy-duty industrial PEB facilities across
              Solapur and Maharashtra—delivered with itemized BOQs and live site
              tracking.
            </motion.p>

            {/* Dual High-Contrast CTAs */}
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34 }}
              className="flex flex-wrap items-center gap-4 pt-1"
            >
              <Link
                href="/estimate"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3.5 font-display text-sm font-bold text-navy-950 shadow-accent-glow hover:from-amber-300 hover:to-amber-400 transition"
              >
                <Calculator className="h-4 w-4" />
                <span>Get Instant Estimate</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/projects"
                className="inline-flex items-center gap-2.5 rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 font-display text-sm font-semibold text-white backdrop-blur hover:bg-white hover:text-navy-950 transition"
              >
                <Compass className="h-4 w-4 text-amber-400" />
                <span>Explore Projects</span>
              </Link>

              <Link
                href="/track?code=SC-2026-042"
                className="inline-flex items-center gap-2 px-2 py-2 font-display text-sm font-semibold text-amber-300 hover:text-amber-200 transition"
              >
                <Radar className="h-4 w-4" />
                <span>Track Live Site</span>
              </Link>
            </motion.div>

            {/* Engineering Commitment Strip */}
            <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-3 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 shrink-0 text-amber-400" />
                <span>On-Time Milestone Handover</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Grade-53 &amp; Fe-550D Lab Tested</span>
              </div>
              <div className="flex items-center gap-2">
                <HardHat className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Transparent Fixed-Price BOQ</span>
              </div>
            </div>
          </div>

          {/* Right Architectural Flagship Showcase Card */}
          <motion.div
            initial={shouldReduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md sm:pb-16 lg:max-w-none">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-navy-950/90 shadow-architectural-xl backdrop-blur">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <Image
                    src={hero.imageUrl}
                    alt={hero.title}
                    fill
                    unoptimized={isUnoptimizedImageUrl(hero.imageUrl)}
                    sizes="(max-width: 1024px) 100vw, 460px"
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />

                  <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>{hero.statusLabel}</span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                    <div>
                      <span className="font-mono text-[11px] font-bold text-amber-400">
                        CODE: {hero.projectCode}
                      </span>
                      <h2 className="font-display text-lg font-bold leading-snug text-white">
                        {hero.title}
                      </h2>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-300">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span>{hero.subtitle}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-obsidian/90 px-5 py-3.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded border border-amber-500/40">
                      <Image
                        src={COMPANY_INFO.logoPath}
                        alt="Surbhi Crest"
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 text-[11px]">
                      <p className="truncate font-semibold text-white">
                        {hero.consultants}
                      </p>
                      <p className="truncate text-slate-400">
                        {hero.consultantRole}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={hero.caseStudyHref}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1.5 font-display text-xs font-bold text-navy-950 hover:bg-amber-400 transition"
                  >
                    <span>Case Study</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              {/* Floating Precision Badges */}
              <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-0 sm:block">
                <div className="rounded-xl border border-white/15 bg-obsidian/95 px-3.5 py-2.5 shadow-lg backdrop-blur sm:absolute sm:-right-4 sm:-top-5 sm:px-4">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-amber-400" />
                    <div>
                      <p className="font-display text-xs font-bold text-white">
                        Zero-Accident HSE
                      </p>
                      <p className="text-[10px] text-slate-400">
                        100% Site Safety Protocol
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-white/15 bg-obsidian/95 px-3.5 py-2.5 shadow-lg backdrop-blur sm:absolute sm:-left-4 sm:bottom-0 sm:px-4">
                  <div className="flex items-center gap-2.5">
                    <Building2 className="h-5 w-5 shrink-0 text-amber-400" />
                    <div>
                      <p className="font-display text-xs font-bold text-white">
                        5-Year Warranty
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Structural Stability
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Integrated 4-Metric Trust & Stats Bar */}
        <div className="mt-10 grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md lg:mt-8 lg:grid-cols-4 lg:gap-6 lg:p-6">
          {HERO_STATS.map((stat, index) => {
            if (index === 0) {
              const statValue =
                hero.projectsCompletedValue?.trim() || "30+";
              const statLabel =
                hero.projectsCompletedLabel?.trim() || "Projects Completed";
              const statSubtitle =
                hero.projectsCompletedSubtitle?.trim() ||
                "Across Residential & Commercial";
              const parsed = parseHeroStatMetric(statValue);
              return (
                <div
                  key={stat.id}
                  className="border-l-2 border-amber-500/70 pl-4"
                >
                  <div className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {parsed ? (
                      <AnimatedCounter
                        key={statValue}
                        target={parsed.target}
                        suffix={parsed.suffix}
                      />
                    ) : (
                      statValue
                    )}
                  </div>
                  <p className="mt-0.5 font-display text-sm font-semibold text-amber-300">
                    {statLabel}
                  </p>
                  <p className="text-xs text-slate-400">{statSubtitle}</p>
                </div>
              );
            }

            return (
              <div
                key={stat.id}
                className="border-l-2 border-amber-500/70 pl-4"
              >
                <div className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <p className="mt-0.5 font-display text-sm font-semibold text-amber-300">
                  {stat.label}
                </p>
                <p className="text-xs text-slate-400">{stat.sub}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
