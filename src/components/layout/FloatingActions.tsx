"use client";

import { useEffect, useState } from "react";
import { ArrowUp, Calculator, MessageCircle, Phone } from "lucide-react";
import { COMPANY_INFO } from "@/lib/company";
import { useQuoteModal } from "@/components/quote/QuoteContext";

export function FloatingActions() {
  const { openQuoteModal } = useQuoteModal();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* Desktop & Tablet Floating WhatsApp Button */}
      <a
        href={COMPANY_INFO.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Surbhi Constructions on WhatsApp"
        className="group fixed bottom-20 right-5 z-[950] hidden items-center gap-2.5 rounded-full bg-emerald-500 p-3.5 text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-600 transition sm:inline-flex lg:bottom-6"
      >
        <MessageCircle className="h-6 w-6" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap font-display text-xs font-bold transition-all duration-300 group-hover:max-w-[140px] group-hover:pr-1">
          Chat on WhatsApp
        </span>
      </a>

      {/* Back to Top Button */}
      {showTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="fixed bottom-20 left-5 z-[950] hidden h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-navy-950 shadow-architectural backdrop-blur hover:bg-amber-500 hover:border-amber-500 transition sm:flex lg:bottom-6"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Mobile Sticky Quick Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-[960] grid grid-cols-3 border-t border-white/15 bg-obsidian/95 text-white backdrop-blur-md lg:hidden">
        <a
          href={COMPANY_INFO.phoneHref}
          className="flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold text-slate-200 hover:text-amber-400"
        >
          <Phone className="h-4 w-4 text-amber-400" />
          <span>Call Now</span>
        </a>
        <button
          type="button"
          onClick={() => openQuoteModal()}
          className="flex flex-col items-center justify-center gap-1 bg-amber-500 py-2.5 text-[11px] font-bold text-navy-950"
        >
          <Calculator className="h-4 w-4" />
          <span>Get Quote</span>
        </button>
        <a
          href={COMPANY_INFO.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold text-emerald-400"
        >
          <MessageCircle className="h-4 w-4" />
          <span>WhatsApp</span>
        </a>
      </div>
    </>
  );
}
