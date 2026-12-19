import bcrypt from "bcryptjs";
import { readFile, stat, writeFile } from "fs/promises";
import path from "path";
import {
  DEFAULT_HERO_SHOWCASE,
  SEED_ENGINEERS,
  SEED_PROJECTS,
  SEED_TESTIMONIALS,
  type SeedEngineer,
  type SeedMilestone,
  type SeedProject,
  type SeedSiteUpdate,
  type SeedTestimonial,
} from "@/lib/seed-data";

export interface DevAdminUserRecord {
  id: string;
  username: string;
  email: string | null;
  name: string;
  passwordHash: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface DevEngineerRecord extends SeedEngineer {
  createdAt: string;
  updatedAt: string;
}

export interface DevProjectRecord extends SeedProject {
  id: string;
  engineerIds: string[];
  expectedHandoverDate: string | null;
  milestones: (SeedMilestone & { id: string; projectId: string })[];
  siteUpdates: (SeedSiteUpdate & { id: string; projectId: string })[];
  createdAt: string;
  updatedAt: string;
}

export interface DevQuoteRecord {
  id: string;
  referenceCode: string;
  fullName: string;
  phone: string;
  email: string;
  serviceType: string;
  projectType: string;
  city: string;
  builtUpAreaSqFt?: number | null;
  floors?: number | null;
  finishGrade?: string | null;
  estimatedMinInr?: number | null;
  estimatedMaxInr?: number | null;
  estimatedBreakdown?: Record<string, unknown> | null;
  preferredCallbackDate?: string | null;
  message: string;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  status: "NEW" | "CONTACTED" | "PROPOSAL_SENT" | "WON" | "ARCHIVED";
  adminNotes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DevApplicationRecord {
  id: string;
  referenceCode: string;
  type: "CAREER" | "VENDOR";
  fullName: string;
  email: string;
  phone: string;
  companyName?: string | null;
  roleOrCategory: string;
  experienceYears?: number | null;
  gstNumber?: string | null;
  documentUrl?: string | null;
  documentName?: string | null;
  notes?: string | null;
  status: "NEW" | "REVIEWING" | "SHORTLISTED" | "APPROVED" | "REJECTED";
  adminNotes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DevHeroShowcaseRecord {
  id: string;
  imageUrl: string;
  projectCode: string;
  statusLabel: string;
  title: string;
  subtitle: string;
  consultants: string;
  consultantRole: string;
  caseStudyHref: string;
  projectsCompletedValue: string;
  projectsCompletedLabel: string;
  projectsCompletedSubtitle: string;
  updatedAt: string;
}

export interface DevStoreShape {
  adminUsers: DevAdminUserRecord[];
  heroShowcase: DevHeroShowcaseRecord;
  engineers: DevEngineerRecord[];
  projects: DevProjectRecord[];
  testimonials: (SeedTestimonial & { createdAt: string; updatedAt: string })[];
  quotes: DevQuoteRecord[];
  applications: DevApplicationRecord[];
}

const STORE_PATH = path.join(process.cwd(), ".local-dev-store.json");

const globalForDevStore = globalThis as unknown as {
  __surbhiDevStore?: DevStoreShape | null;
  __surbhiDevStoreMtimeMs?: number;
};

const DEMO_ENGINEER_IDS = new Set(["eng-rohan-deshpande", "eng-sneha-kulkarni"]);

function createDefaultDevAdmin(): DevAdminUserRecord {
  const now = new Date().toISOString();
  const username = process.env.ADMIN_USERNAME?.trim() || "Jafar";
  const password = process.env.ADMIN_PASSWORD?.trim() || "Badeghar";
  const email =
    process.env.ADMIN_EMAIL?.trim() || "jafar@surbhiconstruction.com";
  const name = process.env.ADMIN_NAME?.trim() || "Er. Jafar Badeghar";
  return {
    id: "admin-jafar-seed",
    username,
    email,
    name,
    passwordHash: bcrypt.hashSync(password, 10),
    role: "SUPER_ADMIN",
    createdAt: now,
    updatedAt: now,
  };
}

function inferEngineerIdsFromConsultants(
  consultants: string,
  engineers: DevEngineerRecord[]
): string[] {
  const lower = (consultants || "").toLowerCase();
  return engineers
    .filter((e) =>
      lower.includes(e.name.replace(/^(Er\.|Ar\.)\s*/i, "").toLowerCase())
    )
    .map((e) => e.id);
}

function createInitialStore(): DevStoreShape {
  const now = new Date().toISOString();
  const adminUsers: DevAdminUserRecord[] = [createDefaultDevAdmin()];
  const engineers: DevEngineerRecord[] = SEED_ENGINEERS.map((e) => ({
    ...e,
    createdAt: now,
    updatedAt: now,
  }));

  const projects: DevProjectRecord[] = SEED_PROJECTS.map((p, idx) => {
    const projectId = `proj-${idx + 1}`;
    return {
      ...p,
      id: projectId,
      engineerIds:
        p.engineerIds ??
        inferEngineerIdsFromConsultants(p.consultants, engineers),
      expectedHandoverDate: p.expectedHandoverDate ?? null,
      beforeImage: p.beforeImage ?? null,
      afterImage: p.afterImage ?? null,
      milestones: p.milestones.map((m, mIdx) => ({
        ...m,
        id: `${projectId}-ms-${mIdx + 1}`,
        projectId,
      })),
      siteUpdates: p.siteUpdates.map((u, uIdx) => ({
        ...u,
        id: `${projectId}-upd-${uIdx + 1}`,
        projectId,
      })),
      createdAt: now,
      updatedAt: now,
    };
  });

  const testimonials = SEED_TESTIMONIALS.map((t) => ({
    ...t,
    createdAt: now,
    updatedAt: now,
  }));

  const quotes: DevQuoteRecord[] = [
    {
      id: "quote-demo-1",
      referenceCode: "QT-2026-101",
      fullName: "Siddharth Kulkarni",
      phone: "+91 98220 44112",
      email: "siddharth.k@example.com",
      serviceType: "Residential Construction",
      projectType: "RESIDENTIAL",
      city: "Jule Solapur",
      builtUpAreaSqFt: 3200,
      floors: 2,
      finishGrade: "PREMIUM",
      estimatedMinInr: 6696000,
      estimatedMaxInr: 7704000,
      estimatedBreakdown: {
        baseRatePerSqFt: 2250,
        structureInr: 3456000,
        finishingInr: 2160000,
        mepInr: 1080000,
      },
      preferredCallbackDate: "2026-12-20",
      message:
        "Looking for turnkey G+1 duplex construction near Jule Solapur with contemporary elevation.",
      attachmentUrl: null,
      attachmentName: null,
      status: "NEW",
      adminNotes: "Site visit pending with Er. Shaiban Patel.",
      createdAt: now,
      updatedAt: now,
    },
  ];

  const applications: DevApplicationRecord[] = [
    {
      id: "app-demo-1",
      referenceCode: "AP-2026-201",
      type: "CAREER",
      fullName: "Rohan Deshpande",
      email: "rohan.civil@example.com",
      phone: "+91 97654 11223",
      companyName: null,
      roleOrCategory: "Site Civil Engineer",
      experienceYears: 4,
      gstNumber: null,
      documentUrl: null,
      documentName: null,
      notes:
        "B.E. Civil from WIT Solapur, 4 years in RCC residential & commercial execution.",
      status: "REVIEWING",
      adminNotes: "Shortlist for Solapur site team interview.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "app-demo-2",
      referenceCode: "AP-2026-202",
      type: "VENDOR",
      fullName: "Mahesh Birajdar",
      email: "sales@birajdarrcc.example.com",
      phone: "+91 94230 88990",
      companyName: "Birajdar Ready-Mix & Aggregates",
      roleOrCategory: "RMC & Cement Supplier",
      experienceYears: 9,
      gstNumber: "27AABCU9603R1ZM",
      documentUrl: null,
      documentName: null,
      notes: "Supplying M20–M40 certified RMC across Solapur district.",
      status: "NEW",
      adminNotes: null,
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    adminUsers,
    heroShowcase: { ...DEFAULT_HERO_SHOWCASE, updatedAt: now },
    engineers,
    projects,
    testimonials,
    quotes,
    applications,
  };
}

function normalizeStore(raw: Partial<DevStoreShape>): DevStoreShape {
  const now = new Date().toISOString();

  const heroShowcase: DevHeroShowcaseRecord = raw.heroShowcase?.imageUrl
    ? {
        ...DEFAULT_HERO_SHOWCASE,
        ...raw.heroShowcase,
        projectsCompletedValue:
          raw.heroShowcase.projectsCompletedValue ||
          DEFAULT_HERO_SHOWCASE.projectsCompletedValue,
        projectsCompletedLabel:
          raw.heroShowcase.projectsCompletedLabel ||
          DEFAULT_HERO_SHOWCASE.projectsCompletedLabel,
        projectsCompletedSubtitle:
          raw.heroShowcase.projectsCompletedSubtitle ||
          DEFAULT_HERO_SHOWCASE.projectsCompletedSubtitle,
        updatedAt: raw.heroShowcase.updatedAt || now,
      }
    : { ...DEFAULT_HERO_SHOWCASE, updatedAt: now };

  const adminUsers: DevAdminUserRecord[] =
    Array.isArray(raw.adminUsers) && raw.adminUsers.length > 0
      ? raw.adminUsers
      : [createDefaultDevAdmin()];

  const rawEngineers: DevEngineerRecord[] = Array.isArray(raw.engineers)
    ? raw.engineers.filter((e) => !DEMO_ENGINEER_IDS.has(e.id))
    : SEED_ENGINEERS.map((e) => ({
        ...e,
        createdAt: now,
        updatedAt: now,
      }));

  const projects: DevProjectRecord[] = (raw.projects ?? []).map((p) => {
    const seedMatch = SEED_PROJECTS.find((sp) => sp.slug === p.slug);
    const baseIds =
      Array.isArray(p.engineerIds) && p.engineerIds.length > 0
        ? p.engineerIds
        : seedMatch?.engineerIds ??
          inferEngineerIdsFromConsultants(p.consultants, rawEngineers);
    const cleanedIds = baseIds.filter((id) => !DEMO_ENGINEER_IDS.has(id));
    return {
      ...p,
      engineerIds: cleanedIds,
      expectedHandoverDate:
        p.expectedHandoverDate ?? seedMatch?.expectedHandoverDate ?? null,
    };
  });

  return {
    adminUsers,
    heroShowcase,
    engineers: rawEngineers,
    projects,
    testimonials: raw.testimonials ?? [],
    quotes: raw.quotes ?? [],
    applications: raw.applications ?? [],
  };
}

export async function readDevStore(): Promise<DevStoreShape> {
  if (!process.env.VERCEL) {
    try {
      const fileStat = await stat(STORE_PATH);
      if (
        globalForDevStore.__surbhiDevStore &&
        globalForDevStore.__surbhiDevStoreMtimeMs === fileStat.mtimeMs
      ) {
        return globalForDevStore.__surbhiDevStore;
      }
      const raw = await readFile(STORE_PATH, "utf-8");
      const parsed = JSON.parse(raw) as Partial<DevStoreShape>;
      const normalized = normalizeStore(parsed);
      globalForDevStore.__surbhiDevStore = normalized;
      globalForDevStore.__surbhiDevStoreMtimeMs = fileStat.mtimeMs;
      return normalized;
    } catch {
      const initial = createInitialStore();
      globalForDevStore.__surbhiDevStore = initial;
      try {
        await writeFile(STORE_PATH, JSON.stringify(initial, null, 2), "utf-8");
        const createdStat = await stat(STORE_PATH);
        globalForDevStore.__surbhiDevStoreMtimeMs = createdStat.mtimeMs;
      } catch {
        // Ignore read-only filesystem errors
      }
      return initial;
    }
  }

  if (globalForDevStore.__surbhiDevStore) {
    return globalForDevStore.__surbhiDevStore;
  }
  const initial = createInitialStore();
  globalForDevStore.__surbhiDevStore = initial;
  return initial;
}

export async function writeDevStore(nextStore: DevStoreShape): Promise<void> {
  globalForDevStore.__surbhiDevStore = nextStore;
  if (!process.env.VERCEL) {
    try {
      await writeFile(STORE_PATH, JSON.stringify(nextStore, null, 2), "utf-8");
      const updatedStat = await stat(STORE_PATH);
      globalForDevStore.__surbhiDevStoreMtimeMs = updatedStat.mtimeMs;
    } catch {
      // Ignore read-only filesystem errors
    }
  }
}
