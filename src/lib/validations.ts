import { z } from "zod";

export const PROJECT_CATEGORIES = [
  "RESIDENTIAL",
  "COMMERCIAL",
  "INDUSTRIAL",
  "INFRASTRUCTURE",
  "INTERIOR",
] as const;

export const PROJECT_CATEGORY_LABELS: Record<
  (typeof PROJECT_CATEGORIES)[number],
  string
> = {
  RESIDENTIAL: "Residential",
  COMMERCIAL: "Commercial",
  INDUSTRIAL: "Industrial",
  INFRASTRUCTURE: "Infrastructure",
  INTERIOR: "Interior",
};

export const PROJECT_STATUSES = ["COMPLETED", "ONGOING", "UPCOMING"] as const;

export const MILESTONE_STAGES = [
  "FOUNDATION",
  "STRUCTURE",
  "MEP",
  "FINISHING",
  "HANDOVER",
] as const;

export const MILESTONE_STATUSES = [
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
] as const;

export const QUOTE_STATUSES = [
  "NEW",
  "CONTACTED",
  "PROPOSAL_SENT",
  "WON",
  "ARCHIVED",
] as const;

export const APPLICATION_TYPES = ["CAREER", "VENDOR"] as const;
export const APPLICATION_STATUSES = [
  "NEW",
  "REVIEWING",
  "SHORTLISTED",
  "APPROVED",
  "REJECTED",
] as const;

export const FINISH_GRADES = ["STANDARD", "PREMIUM", "LUXURY"] as const;

/* ============================================================================
   1. CONSTRUCTION COST ESTIMATOR SCHEMA & ENGINE
   ============================================================================ */
export const estimateInputSchema = z.object({
  projectType: z.enum(PROJECT_CATEGORIES),
  builtUpAreaSqFt: z.coerce
    .number()
    .int()
    .min(400, "Minimum built-up area is 400 sq.ft.")
    .max(1000000, "Area exceeds maximum online estimate limit"),
  floors: z.coerce
    .number()
    .int()
    .min(1, "At least 1 floor is required")
    .max(30, "Maximum 30 floors supported online"),
  finishGrade: z.enum(FINISH_GRADES),
});

export type EstimateInput = z.infer<typeof estimateInputSchema>;

export interface EstimateBreakdown {
  baseRatePerSqFt: number;
  floorMultiplier: number;
  totalAreaSqFt: number;
  estimatedMinInr: number;
  estimatedMaxInr: number;
  structureInr: number;
  finishingInr: number;
  mepInr: number;
  designAndManagementInr: number;
  estimatedDurationMonths: number;
}

export const BASE_RATES_INR: Record<
  (typeof PROJECT_CATEGORIES)[number],
  Record<(typeof FINISH_GRADES)[number], number>
> = {
  RESIDENTIAL: {
    STANDARD: 1750,
    PREMIUM: 2250,
    LUXURY: 3050,
  },
  COMMERCIAL: {
    STANDARD: 2050,
    PREMIUM: 2650,
    LUXURY: 3500,
  },
  INDUSTRIAL: {
    STANDARD: 1350,
    PREMIUM: 1750,
    LUXURY: 2250,
  },
  INFRASTRUCTURE: {
    STANDARD: 1650,
    PREMIUM: 2150,
    LUXURY: 2800,
  },
  INTERIOR: {
    STANDARD: 1450,
    PREMIUM: 1950,
    LUXURY: 2750,
  },
};

export function calculateConstructionEstimate(
  input: EstimateInput
): EstimateBreakdown {
  const baseRate = BASE_RATES_INR[input.projectType][input.finishGrade];
  // Deeper footing/column complexity adds ~2.5% per additional floor above G+1
  const floorMultiplier =
    input.floors <= 2 ? 1 : Number((1 + (input.floors - 2) * 0.025).toFixed(3));
  const effectiveRate = Math.round(baseRate * floorMultiplier);
  const midpoint = input.builtUpAreaSqFt * effectiveRate;

  const estimatedMinInr = Math.round(midpoint * 0.93);
  const estimatedMaxInr = Math.round(midpoint * 1.07);

  // Typical civil turnkey split: 48% Structure, 30% Finishing, 15% MEP, 7% Engineering & PMC
  const structureInr = Math.round(midpoint * 0.48);
  const finishingInr = Math.round(midpoint * 0.3);
  const mepInr = Math.round(midpoint * 0.15);
  const designAndManagementInr = Math.max(
    0,
    midpoint - structureInr - finishingInr - mepInr
  );

  const areaMonths =
    input.projectType === "INDUSTRIAL"
      ? Math.ceil(input.builtUpAreaSqFt / 40000) + 5
      : Math.ceil(input.builtUpAreaSqFt / 1200) + input.floors * 1.5 + 4;

  return {
    baseRatePerSqFt: effectiveRate,
    floorMultiplier,
    totalAreaSqFt: input.builtUpAreaSqFt,
    estimatedMinInr,
    estimatedMaxInr,
    structureInr,
    finishingInr,
    mepInr,
    designAndManagementInr,
    estimatedDurationMonths: Math.min(36, Math.max(5, Math.round(areaMonths))),
  };
}

export function formatInrCurrency(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} Lakhs`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

/* ============================================================================
   2. QUOTE INQUIRY SCHEMA
   ============================================================================ */
export const createQuoteSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\s\-()]{8,18}$/, "Please provide a valid phone number"),
  email: z.string().trim().email("Please provide a valid email address"),
  serviceType: z.string().trim().min(2, "Please select a service").max(120),
  projectType: z.string().trim().min(2, "Please select a project type").max(120),
  city: z.string().trim().min(2, "Site location / city is required").max(140),
  builtUpAreaSqFt: z.coerce.number().int().positive().max(2000000).optional().nullable(),
  floors: z.coerce.number().int().min(1).max(50).optional().nullable(),
  finishGrade: z.string().trim().max(40).optional().nullable(),
  estimatedMinInr: z.coerce.number().int().nonnegative().optional().nullable(),
  estimatedMaxInr: z.coerce.number().int().nonnegative().optional().nullable(),
  estimatedBreakdown: z.record(z.unknown()).optional().nullable(),
  preferredCallbackDate: z.string().trim().max(40).optional().nullable(),
  message: z
    .string()
    .trim()
    .min(8, "Please describe your site requirements (at least 8 characters)")
    .max(3000),
  attachmentUrl: z.string().trim().max(500).optional().nullable(),
  attachmentName: z.string().trim().max(200).optional().nullable(),
});

export const updateQuoteSchema = z.object({
  status: z.enum(QUOTE_STATUSES).optional(),
  adminNotes: z.string().trim().max(2000).optional().nullable(),
});

export const createEngineerSchema = z.object({
  name: z.string().trim().min(2, "Engineer name is required").max(120),
  designation: z.string().trim().min(2, "Designation is required").max(120),
  specialization: z.string().trim().max(180).optional().nullable(),
  phone: z.string().trim().max(30).optional().nullable(),
  isActive: z.boolean().default(true),
});

export const updateEngineerSchema = createEngineerSchema.partial();

/* ============================================================================
   3. PROJECT, GALLERY & TRACKING SCHEMAS
   ============================================================================ */
export const createProjectSchema = z.object({
  slug: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-z0-9-]*$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .optional(),
  projectCode: z
    .string()
    .trim()
    .max(30)
    .regex(/^[A-Za-z0-9-]*$/, "Project code must use letters, numbers, and hyphens")
    .optional(),
  isPublicPortfolio: z.boolean().default(true),
  title: z.string().trim().min(2, "Project or photo title is required").max(180),
  category: z.enum(PROJECT_CATEGORIES),
  subcategory: z.string().trim().max(100).optional(),
  status: z.enum(PROJECT_STATUSES).default("COMPLETED"),
  location: z.string().trim().min(2).max(160).default("Solapur, Maharashtra"),
  areaSqFt: z.coerce.number().int().positive("Area must be greater than 0").max(5000000),
  duration: z.string().trim().max(80).optional(),
  deliveryLabel: z.string().trim().max(80).optional(),
  expectedHandoverDate: z.string().trim().max(60).optional().nullable(),
  clientName: z.string().trim().max(140).optional(),
  consultants: z.string().trim().max(240).optional(),
  engineerIds: z.array(z.string().trim().min(1)).default([]),
  summary: z.string().trim().max(500).optional(),
  description: z.string().trim().max(4000).optional(),
  highlights: z.array(z.string().trim().min(1).max(300)).default([]),
  specs: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(160),
      })
    )
    .default([]),
  coverImage: z.string().trim().max(500).optional(),
  imageUrl: z.string().trim().max(500).optional(),
  galleryImages: z.array(z.string().trim().min(1).max(500)).default([]),
  beforeImage: z.string().trim().max(500).optional().nullable(),
  afterImage: z.string().trim().max(500).optional().nullable(),
  progressPercent: z.coerce.number().int().min(0).max(100).default(0),
  featured: z.boolean().default(false),
});

export const updateProjectSchema = createProjectSchema.partial();

export const updateMilestoneSchema = z.object({
  status: z.enum(MILESTONE_STATUSES).optional(),
  progressPercent: z.coerce.number().int().min(0).max(100).optional(),
  targetDate: z.string().trim().max(40).optional().nullable(),
  completedAt: z.string().trim().max(40).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
  photos: z.array(z.string().trim().min(1).max(500)).optional(),
  recalculateProgress: z.boolean().optional(),
});

export const createSiteUpdateSchema = z.object({
  title: z.string().trim().max(160).optional(),
  summary: z.string().trim().min(3, "Status note is required").max(2000),
  engineerName: z.string().trim().min(2, "Engineer name is required").max(120),
  photoUrls: z.array(z.string().trim().min(1).max(500)).default([]),
});

/* ============================================================================
   4. TESTIMONIAL & APPLICATION SCHEMAS
   ============================================================================ */
export const createTestimonialSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  designation: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(140),
  projectRef: z.string().trim().min(2).max(160),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  quote: z.string().trim().min(10).max(1200),
  featured: z.boolean().default(true),
  orderIndex: z.coerce.number().int().min(0).max(999).default(0),
});

export const updateTestimonialSchema = createTestimonialSchema.partial();

export const createApplicationSchema = z.object({
  type: z.enum(APPLICATION_TYPES),
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email address is required"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\s\-()]{8,18}$/, "Valid phone number is required"),
  companyName: z.string().trim().max(160).optional().nullable(),
  roleOrCategory: z.string().trim().min(2, "Role or trade category is required").max(120),
  experienceYears: z.coerce.number().int().min(0).max(70).optional().nullable(),
  gstNumber: z
    .string()
    .trim()
    .max(25)
    .optional()
    .nullable(),
  documentUrl: z.string().trim().max(500).optional().nullable(),
  documentName: z.string().trim().max(200).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
});

export const updateApplicationSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  adminNotes: z.string().trim().max(2000).optional().nullable(),
});

export const adminLoginSchema = z
  .object({
    username: z.string().trim().min(2).max(120).optional(),
    email: z.string().trim().min(2).max(120).optional(),
    password: z.string().min(4, "Password is required").max(200),
  })
  .refine((data) => Boolean(data.username || data.email), {
    message: "Username or email is required.",
  });

export const ADMIN_ROLES = ["SUPER_ADMIN", "PROJECT_MANAGER"] as const;

export const createAdminUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters.")
    .max(60, "Username must be at most 60 characters."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(200),
  name: z.string().trim().max(120).optional(),
  email: z
    .string()
    .trim()
    .email("Invalid email address.")
    .optional()
    .or(z.literal(""))
    .nullable(),
  role: z.enum(ADMIN_ROLES).default("SUPER_ADMIN"),
});

export const updateAdminUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters.")
    .max(60, "Username must be at most 60 characters.")
    .optional(),
  password: z
    .string()
    .max(200)
    .optional()
    .refine((val) => !val || val.length >= 6, {
      message: "New password must be at least 6 characters.",
    }),
  name: z.string().trim().max(120).optional(),
  email: z
    .string()
    .trim()
    .email("Invalid email address.")
    .optional()
    .or(z.literal(""))
    .nullable(),
  role: z.enum(ADMIN_ROLES).optional(),
});

export const updateHeroShowcaseSchema = z.object({
  imageUrl: z
    .string()
    .trim()
    .min(1, "Building photo URL is required.")
    .max(500),
  projectCode: z
    .string()
    .trim()
    .min(2, "Project code is required.")
    .max(40),
  statusLabel: z
    .string()
    .trim()
    .min(2, "Status label is required.")
    .max(80),
  title: z
    .string()
    .trim()
    .min(2, "Project title is required.")
    .max(180),
  subtitle: z
    .string()
    .trim()
    .min(2, "Location & specs subtitle is required.")
    .max(180),
  consultants: z
    .string()
    .trim()
    .min(2, "Consultants / engineers text is required.")
    .max(200),
  consultantRole: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .default("Project Consultants"),
  caseStudyHref: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((val) => val.startsWith("/") || /^https?:\/\//i.test(val), {
      message: "Case Study link must start with '/' or 'https://'",
    })
    .default("/projects"),
  projectsCompletedValue: z
    .string()
    .trim()
    .min(1, "Stat value is required")
    .max(20)
    .default("30+"),
  projectsCompletedLabel: z
    .string()
    .trim()
    .min(1, "Stat label is required")
    .max(60)
    .default("Projects Completed"),
  projectsCompletedSubtitle: z
    .string()
    .trim()
    .min(1, "Stat subtitle is required")
    .max(100)
    .default("Across Residential & Commercial"),
});
