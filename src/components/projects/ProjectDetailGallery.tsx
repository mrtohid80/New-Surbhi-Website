"use client";

import { useState } from "react";
import Image from "next/image";
import { Calculator, Expand } from "lucide-react";
import type { PublicProjectDTO } from "@/lib/data-service";
import {
  formatAssignedEngineers,
  isUnoptimizedImageUrl,
} from "@/lib/project-format";
import { PROJECT_CATEGORY_LABELS } from "@/lib/validations";
import {
  LightboxModal,
  type LightboxSlide,
} from "@/components/projects/LightboxModal";
import { useQuoteModal } from "@/components/quote/QuoteContext";

export function ProjectDetailActions({
  project,
}: {
  project: PublicProjectDTO;
}) {
  const { openQuoteModal } = useQuoteModal();

  return (
    <button
      type="button"
      onClick={() =>
        openQuoteModal({
          projectType: project.category,
          serviceType:
            project.category === "COMMERCIAL"
              ? "Commercial Construction"
              : project.category === "INDUSTRIAL"
              ? "Industrial Construction"
              : project.category === "INTERIOR"
              ? "Interior & Finishing Work"
              : "Residential Construction",
          builtUpAreaSqFt: project.areaSqFt,
          note: `Interested in a similar build to "${project.title}" (${project.projectCode}, ~${project.areaSqFt.toLocaleString(
            "en-IN"
          )} sq.ft.).`,
        })
      }
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-3.5 font-display text-sm font-bold text-navy-950 shadow-accent-glow hover:from-amber-300 hover:to-amber-400 transition"
    >
      <Calculator className="h-4 w-4" />
      <span>Request Quote for Similar Build</span>
    </button>
  );
}

export function ProjectDetailGallery({
  project,
}: {
  project: PublicProjectDTO;
}) {
  const images =
    project.galleryImages.length > 0
      ? project.galleryImages
      : [project.coverImage];

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  const slides: LightboxSlide[] = images.map((src, i) => ({
    src,
    title: `${project.title} — View ${i + 1}`,
    subtitle: project.subcategory,
    categoryLabel: PROJECT_CATEGORY_LABELS[project.category] || project.category,
    areaLabel: `${project.areaSqFt.toLocaleString("en-IN")} Sq. Ft.`,
    handledBy: formatAssignedEngineers(project.engineers, project.consultants),
    location: project.location,
  }));

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {images.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            onClick={() => {
              setLightboxIdx(i);
              setLightboxOpen(true);
            }}
            className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-obsidian text-left ${
              i === 0 ? "aspect-[16/9] sm:col-span-2" : "aspect-[4/3]"
            }`}
          >
            <Image
              src={src}
              alt={`${project.title} gallery photo ${i + 1}`}
              fill
              unoptimized={isUnoptimizedImageUrl(src)}
              sizes="(max-width: 1024px) 100vw, 800px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-obsidian/85 px-3 py-1.5 text-xs font-semibold text-white">
              <Expand className="h-3.5 w-3.5 text-amber-400" />
              <span>Expand Photo</span>
            </span>
          </button>
        ))}
      </div>

      <LightboxModal
        slides={slides}
        currentIndex={lightboxIdx}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIdx}
      />
    </>
  );
}
