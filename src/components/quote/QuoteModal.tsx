"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calculator, X } from "lucide-react";
import { useQuoteModal } from "@/components/quote/QuoteContext";
import { SmartQuoteForm } from "@/components/quote/SmartQuoteForm";

export function QuoteModal() {
  const { isModalOpen, prefill, closeQuoteModal } = useQuoteModal();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isModalOpen) closeQuoteModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen, closeQuoteModal]);

  useEffect(() => {
    document.body.style.overflow = isModalOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  return (
    <AnimatePresence>
      {isModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1500] flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-sm"
          onClick={closeQuoteModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={closeQuoteModal}
              aria-label="Close quote modal"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-navy-950 transition"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-6 flex items-center gap-3 pr-8">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-amber-400">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-navy-950 sm:text-xl">
                  Request Detailed Construction Quote
                </h3>
                <p className="text-xs text-slate-500">
                  Itemized BOQ &amp; engineering consultation from our Solapur desk
                </p>
              </div>
            </div>

            <SmartQuoteForm prefill={prefill} compact />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
