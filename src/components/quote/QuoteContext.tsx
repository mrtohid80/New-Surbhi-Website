"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import type { EstimateBreakdown } from "@/lib/validations";

export interface LockedEstimatePrefill {
  projectType?: string;
  serviceType?: string;
  builtUpAreaSqFt?: number;
  floors?: number;
  finishGrade?: string;
  estimatedMinInr?: number;
  estimatedMaxInr?: number;
  estimatedBreakdown?: EstimateBreakdown;
  note?: string;
  fullName?: string;
  phone?: string;
  email?: string;
  city?: string;
}

interface QuoteContextValue {
  isModalOpen: boolean;
  prefill: LockedEstimatePrefill | null;
  openQuoteModal: (data?: LockedEstimatePrefill) => void;
  closeQuoteModal: () => void;
  clearPrefill: () => void;
}

const QuoteContext = createContext<QuoteContextValue | undefined>(undefined);

export function QuoteModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [prefill, setPrefill] = useState<LockedEstimatePrefill | null>(null);

  const openQuoteModal = useCallback((data?: LockedEstimatePrefill) => {
    if (data) setPrefill(data);
    setIsModalOpen(true);
  }, []);

  const closeQuoteModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const clearPrefill = useCallback(() => {
    setPrefill(null);
  }, []);

  return (
    <QuoteContext.Provider
      value={{
        isModalOpen,
        prefill,
        openQuoteModal,
        closeQuoteModal,
        clearPrefill,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
}

export function useQuoteModal() {
  const ctx = useContext(QuoteContext);
  if (!ctx) {
    throw new Error("useQuoteModal must be used inside QuoteModalProvider");
  }
  return ctx;
}
