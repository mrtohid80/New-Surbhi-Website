import {
  BASE_RATES_INR,
  FINISH_GRADES,
  PROJECT_CATEGORIES,
} from "@/lib/validations";

export type ConstructionCategory = (typeof PROJECT_CATEGORIES)[number];
export type QuotationGrade = (typeof FINISH_GRADES)[number] | "CUSTOM";
export type DiscountMode = "AMOUNT" | "PERCENT";

export interface BoqLineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
  isManualAmount?: boolean;
  isCustom?: boolean;
  stageKey?: string;
}

export interface QuotationTotals {
  subtotal: number;
  discountAmount: number;
  taxableSubtotal: number;
  gstAmount: number;
  grandTotal: number;
}

export const BOQ_UNIT_OPTIONS = [
  "Sq. Ft.",
  "LS",
  "Nos.",
  "Rmt",
  "Brass",
] as const;

export const QUOTATION_TYPE_OPTIONS: {
  id: ConstructionCategory;
  label: string;
  sub: string;
  service: string;
}[] = [
  {
    id: "RESIDENTIAL",
    label: "Residential",
    sub: "Villas & Apartments",
    service: "Residential Construction",
  },
  {
    id: "COMMERCIAL",
    label: "Commercial",
    sub: "Offices & Retail",
    service: "Commercial Construction",
  },
  {
    id: "INDUSTRIAL",
    label: "Industrial",
    sub: "PEB & Warehouses",
    service: "Industrial Construction",
  },
  {
    id: "INFRASTRUCTURE",
    label: "Infrastructure",
    sub: "Civil & Roads",
    service: "Civil Works",
  },
  {
    id: "INTERIOR",
    label: "Interior",
    sub: "Turnkey Finishing",
    service: "Interior & Finishing Work",
  },
];

export const QUOTATION_GRADE_OPTIONS: {
  id: QuotationGrade;
  title: string;
  tag: string;
  summary: string;
}[] = [
  {
    id: "STANDARD",
    title: "Standard",
    tag: "Essential Spec",
    summary: "Grade-53 cement, Fe-550D TMT, vitrified tiles & ISI MEP",
  },
  {
    id: "PREMIUM",
    title: "Premium",
    tag: "Most Chosen",
    summary: "Stone/HPL elevation, large-format tiles, teak & Jaguar",
  },
  {
    id: "LUXURY",
    title: "Luxury",
    tag: "Bespoke Flagship",
    summary: "Italian marble, CNC jaali, DGU glazing & smart automation",
  },
  {
    id: "CUSTOM",
    title: "Custom",
    tag: "Manual Rate",
    summary: "Tailored engineer rate per sq.ft. & custom BOQ scope",
  },
];

export interface BoqStageTemplate {
  key: string;
  description: string;
  unit: string;
  share: number;
}

export const DEFAULT_BOQ_STAGES: BoqStageTemplate[] = [
  {
    key: "excavation-foundation",
    description: "Excavation & Foundation (PCC, RCC Footings & Plinth Beam)",
    unit: "Sq. Ft.",
    share: 0.12,
  },
  {
    key: "rcc-superstructure",
    description: "RCC Superstructure (Columns, Beams, Slabs & Staircase)",
    unit: "Sq. Ft.",
    share: 0.32,
  },
  {
    key: "brickwork-plastering",
    description: "Brickwork & Plastering (AAC/Red Brick Masonry & Neeru/Sand Face)",
    unit: "Sq. Ft.",
    share: 0.14,
  },
  {
    key: "flooring-tiling",
    description: "Flooring & Tiling (Vitrified/Marble Flooring & Bathroom Dado)",
    unit: "Sq. Ft.",
    share: 0.12,
  },
  {
    key: "doors-windows",
    description: "Doors & Windows (Main Teak Frame, Flush Doors & UPVC/Alum)",
    unit: "Sq. Ft.",
    share: 0.08,
  },
  {
    key: "mep",
    description: "Electrical & Plumbing (MEP Concealed Wiring, CPVC & Sanitary)",
    unit: "Sq. Ft.",
    share: 0.11,
  },
  {
    key: "painting-waterproofing",
    description: "Painting & Waterproofing (Terrace/Bath Membrane & Putty/Emulsion)",
    unit: "Sq. Ft.",
    share: 0.07,
  },
  {
    key: "architectural-approvals",
    description: "Architectural & Approvals (2D/3D Elevation, Structural Drawings & PMC)",
    unit: "LS",
    share: 0.04,
  },
];

export const DEFAULT_QUOTATION_TERMS = [
  "1. Quotation Validity: This BOQ quotation is valid for 30 days from the quotation date.",
  "2. Stage-Wise Payment Schedule: 15% Booking & Mobilization | 25% Plinth & Foundation | 30% RCC Superstructure | 20% Brickwork, Plaster & MEP | 10% Finishing & Handover.",
  "3. Material Quality: Grade-53 OPC/PPC cement, Fe-550D TMT reinforcement steel, and BIS/NBC compliant site execution.",
  "4. Exclusions: Plot cost, statutory municipal sanction fees, borewell/compound wall (unless itemized above), and utility deposits.",
  "5. Structural Assurance: Covered by Surbhi Constructions Pvt. Ltd.'s 5-Year Structural Stability Warranty.",
].join("\n");

export function getSuggestedBaseRatePerSqFt(
  category: ConstructionCategory,
  grade: QuotationGrade,
  floors: number,
  fallbackRate = 2250
): number {
  if (grade === "CUSTOM") return fallbackRate;
  const base = BASE_RATES_INR[category]?.[grade] ?? 2250;
  const safeFloors = Math.max(1, floors);
  const floorMultiplier =
    safeFloors <= 2 ? 1 : 1 + (safeFloors - 2) * 0.025;
  return Math.round(base * floorMultiplier);
}

export function buildDefaultBoqItems(
  areaSqFt: number,
  baseRatePerSqFt: number
): BoqLineItem[] {
  const safeArea = Math.max(1, Math.round(areaSqFt));
  const safeRate = Math.max(0, Math.round(baseRatePerSqFt));
  const targetTotal = safeArea * safeRate;

  let runningSum = 0;
  return DEFAULT_BOQ_STAGES.map((stage, index) => {
    const isLast = index === DEFAULT_BOQ_STAGES.length - 1;
    if (!isLast && stage.unit === "Sq. Ft.") {
      const rate = Math.round(safeRate * stage.share);
      const amount = safeArea * rate;
      runningSum += amount;
      return {
        id: `boq-${stage.key}`,
        stageKey: stage.key,
        description: stage.description,
        quantity: safeArea,
        unit: stage.unit,
        rate,
        amount,
        isManualAmount: false,
        isCustom: false,
      };
    }

    const amount = isLast
      ? Math.max(0, targetTotal - runningSum)
      : Math.round(targetTotal * stage.share);
    const quantity = stage.unit === "LS" ? 1 : safeArea;
    const rate = quantity > 0 ? Math.round(amount / quantity) : amount;
    if (!isLast) runningSum += quantity * rate;

    return {
      id: `boq-${stage.key}`,
      stageKey: stage.key,
      description: stage.description,
      quantity,
      unit: stage.unit,
      rate,
      amount: isLast ? amount : quantity * rate,
      isManualAmount: false,
      isCustom: false,
    };
  });
}

export function recalculateBoqForAreaAndRate(
  currentItems: BoqLineItem[],
  areaSqFt: number,
  baseRatePerSqFt: number
): BoqLineItem[] {
  const defaults = buildDefaultBoqItems(areaSqFt, baseRatePerSqFt);
  const defaultMap = new Map(defaults.map((d) => [d.stageKey, d]));

  return currentItems.map((item) => {
    if (item.isCustom || item.isManualAmount || !item.stageKey) {
      return item;
    }
    const fresh = defaultMap.get(item.stageKey);
    if (!fresh) return item;
    return {
      ...item,
      quantity: fresh.quantity,
      rate: fresh.rate,
      amount: fresh.amount,
    };
  });
}

export function calculateQuotationTotals(params: {
  items: BoqLineItem[];
  discountMode: DiscountMode;
  discountValue: number;
  gstPercent: number;
}): QuotationTotals {
  const subtotal = params.items.reduce(
    (sum, item) => sum + Math.max(0, Math.round(item.amount || 0)),
    0
  );

  const safeDiscountVal = Math.max(0, Number(params.discountValue) || 0);
  const rawDiscount =
    params.discountMode === "PERCENT"
      ? Math.round((subtotal * Math.min(100, safeDiscountVal)) / 100)
      : Math.round(safeDiscountVal);
  const discountAmount = Math.min(subtotal, Math.max(0, rawDiscount));

  const taxableSubtotal = Math.max(0, subtotal - discountAmount);
  const safeGst = Math.max(0, Number(params.gstPercent) || 0);
  const gstAmount = Math.round((taxableSubtotal * safeGst) / 100);
  const grandTotal = taxableSubtotal + gstAmount;

  return {
    subtotal,
    discountAmount,
    taxableSubtotal,
    gstAmount,
    grandTotal,
  };
}

export function formatIndianRupees(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  return `₹${rounded.toLocaleString("en-IN")}`;
}

export function formatFloorLabel(floors: number): string {
  const safe = Math.max(1, Math.round(floors || 1));
  if (safe === 1) return "Ground (G)";
  return `G+${safe - 1} (${safe} Floors)`;
}

export function generateQuotationNumber(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(101 + Math.random() * 898);
  return `SC-QT-${year}-${suffix}`;
}
