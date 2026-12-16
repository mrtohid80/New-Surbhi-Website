"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeftRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/MotionPrimitives";

export function BeforeAfterSection() {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(0, Math.min(100, pct)));
  };

  return (
    <section
      id="before-after"
      className="blueprint-grid-light bg-surface-muted py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-800">
            <Sparkles className="h-3.5 w-3.5" /> Witness the Transformation
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
            Before &amp; After:{" "}
            <span className="text-amber-600">
              Site Execution &amp; Architectural Transformation
            </span>
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Drag the divider across to compare the raw RCC &amp; brick
            superstructure against the turnkey multi-tier luxury facade for{" "}
            <strong className="text-navy-950">Mr. Nikhik Dhanpale</strong>.
          </p>
        </Reveal>

        <Reveal className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Interactive Vertical Comparison Slider (625/1024 exact portrait ratio) */}
          <div className="lg:col-span-6 flex justify-center">
            <div
              ref={containerRef}
              onPointerDown={(e) => {
                draggingRef.current = true;
                updateFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (draggingRef.current) updateFromClientX(e.clientX);
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              onPointerLeave={() => {
                draggingRef.current = false;
              }}
              className="relative w-full max-w-[440px] select-none overflow-hidden rounded-2xl border-2 border-navy-900/15 bg-obsidian shadow-architectural-xl touch-none"
              style={{ aspectRatio: "625 / 1024" }}
            >
              {/* After Image Underneath */}
              <Image
                src="/images/transformation-after.jpg"
                alt="After: Completed Mr. Nikhik Dhanpale Luxury Villa Elevation"
                fill
                sizes="(max-width: 768px) 100vw, 440px"
                className="object-cover pointer-events-none"
              />
              <span className="absolute right-3 top-3 z-10 rounded-full bg-emerald-600/90 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
                After: Architectural Elevation
              </span>

              {/* Before Image Clipped on Top */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
              >
                <Image
                  src="/images/transformation-before.jpg"
                  alt="Before: Raw Concrete & Brick Superstructure"
                  fill
                  sizes="(max-width: 768px) 100vw, 440px"
                  className="object-cover pointer-events-none"
                />
                <span className="absolute left-3 top-3 z-10 rounded-full bg-obsidian/90 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-wider text-amber-400 backdrop-blur">
                  Before: Raw RCC Structure
                </span>
              </div>

              {/* Draggable Divider Line & Handle */}
              <div
                style={{ left: `${position}%` }}
                className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2 flex flex-col items-center"
              >
                <div className="h-full w-0.5 bg-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.9)]" />
                <div className="absolute top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-amber-500 text-navy-950 shadow-lg">
                  <ArrowLeftRight className="h-4 w-4" />
                </div>
              </div>

              {/* Accessible Range Input */}
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(position)}
                onChange={(e) => setPosition(Number(e.target.value))}
                aria-label="Before and after transformation slider"
                className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
              />
            </div>
          </div>

          {/* Engineering Transformation Specs */}
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-architectural sm:p-8">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600">
                Case Reference: SC-2026-042
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-navy-950">
                From Brick-and-RCC Frame to Turnkey Architectural Landmark
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Every architectural detail visible in the finished elevation was
                structurally pre-engineered during slab casting—ensuring clean
                cantilevered balcony drops, hidden drainage routing, and
                recessed exterior lighting channels.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Client
                  </p>
                  <p className="mt-0.5 font-display text-sm font-bold text-navy-950">
                    Mr. Nikhik Dhanpale
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Project Consultants
                  </p>
                  <p className="mt-0.5 font-display text-sm font-bold text-navy-950">
                    Er. Shaiban Patel &amp; Er. Jafar Badeghar
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Turnkey Scope
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-700">
                    RCC Superstructure, Cantilever Balconies, Stone Cladding &amp;
                    Facade Lighting
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Warranty &amp; Status
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-emerald-700">
                    Active Execution &bull; 5-Year Structural Warranty
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
