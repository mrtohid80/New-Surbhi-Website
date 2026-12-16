"use client";

import { useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  HardHat,
  MapPin,
  Ruler,
  X,
} from "lucide-react";
import { isUnoptimizedImageUrl } from "@/lib/project-format";

export interface LightboxSlide {
  src: string;
  title: string;
  subtitle?: string;
  description?: string;
  meta?: string;
  categoryLabel?: string;
  areaLabel?: string;
  handledBy?: string;
  statusLabel?: string;
  location?: string;
}

export function LightboxModal({
  slides,
  currentIndex,
  isOpen,
  onClose,
  onIndexChange,
}: {
  slides: LightboxSlide[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onIndexChange: (nextIndex: number) => void;
}) {
  const safeIndex =
    slides.length > 0
      ? ((currentIndex % slides.length) + slides.length) % slides.length
      : 0;
  const activeSlide = slides[safeIndex];

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onIndexChange(safeIndex - 1);
      if (e.key === "ArrowRight") onIndexChange(safeIndex + 1);
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, onIndexChange, safeIndex]);

  return (
    <AnimatePresence>
      {isOpen && activeSlide && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[1600] flex items-center justify-center bg-obsidian/95 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Project photo gallery viewer"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo viewer"
            className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-amber-500 hover:text-navy-950 transition"
          >
            <X className="h-5 w-5" />
          </button>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onIndexChange(safeIndex - 1);
                }}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-white hover:bg-amber-500 hover:text-navy-950 transition sm:left-6"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onIndexChange(safeIndex + 1);
                }}
                aria-label="Next image"
                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-white hover:bg-amber-500 hover:text-navy-950 transition sm:right-6"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-navy-950 shadow-2xl"
          >
            <div className="relative h-[52vh] w-full bg-black sm:h-[62vh]">
              <Image
                src={activeSlide.src}
                alt={activeSlide.title}
                fill
                unoptimized={isUnoptimizedImageUrl(activeSlide.src)}
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-contain"
              />
              <span className="absolute bottom-3 right-3 rounded-full border border-white/10 bg-obsidian/85 px-3 py-1 font-mono text-xs text-amber-400">
                {safeIndex + 1} / {slides.length}
              </span>
            </div>

            <div className="border-t border-white/10 bg-obsidian px-6 py-4 text-white space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-display text-lg font-bold text-white">
                  {activeSlide.title}
                </h4>

                <div className="flex flex-wrap items-center gap-2">
                  {activeSlide.categoryLabel && (
                    <span className="rounded-full bg-amber-500 px-3 py-0.5 font-display text-xs font-bold text-navy-950">
                      {activeSlide.categoryLabel}
                    </span>
                  )}
                  {activeSlide.areaLabel && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-0.5 font-mono text-xs font-semibold text-white">
                      <Ruler className="h-3 w-3 text-amber-400" />
                      {activeSlide.areaLabel}
                    </span>
                  )}
                  {activeSlide.subtitle && !activeSlide.categoryLabel && (
                    <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-0.5 text-xs font-semibold text-amber-300">
                      {activeSlide.subtitle}
                    </span>
                  )}
                </div>
              </div>

              {activeSlide.description && (
                <p className="text-sm text-slate-300">
                  {activeSlide.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-0.5 text-xs text-slate-300">
                {activeSlide.handledBy && (
                  <span className="inline-flex items-center gap-1.5">
                    <HardHat className="h-3.5 w-3.5 text-amber-400" />
                    <span>
                      <strong className="text-white">Handled by:</strong>{" "}
                      {activeSlide.handledBy}
                    </span>
                  </span>
                )}
                {activeSlide.location && (
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-amber-400" />
                    <span>{activeSlide.location}</span>
                  </span>
                )}
                {activeSlide.meta && !activeSlide.handledBy && (
                  <span className="font-mono text-slate-400">
                    {activeSlide.meta}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
