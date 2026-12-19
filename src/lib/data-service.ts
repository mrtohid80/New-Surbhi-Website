import { unstable_noStore as noStore } from "next/cache";
import { hashPassword } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import {
  readDevStore,
  writeDevStore,
  type DevAdminUserRecord,
  type DevApplicationRecord,
  type DevEngineerRecord,
  type DevProjectRecord,
  type DevQuoteRecord,
} from "@/lib/dev-store";
import {
  DEFAULT_HERO_SHOWCASE,
  SEED_PROJECTS,
  SEED_TESTIMONIALS,
} from "@/lib/seed-data";
import { MILESTONE_STAGES, PROJECT_CATEGORY_LABELS } from "@/lib/validations";
import type {
  ApplicationStatus,
  ApplicationType,
  MilestoneStage,
  MilestoneStatus,
  Prisma,
  ProjectCategory,
  ProjectStatus,
  QuoteStatus,
} from "@prisma/client";

export interface HeroShowcaseDTO {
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

export interface AdminDashboardCounts {
  quotes: number;
  newQuotes: number;
  testimonials: number;
  applications: number;
  newApplications: number;
  adminUsers: number;
}

export interface AdminUserDTO {
  id: string;
  username: string;
  email: string | null;
  name: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export class AdminUserError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export interface EngineerDTO {
  id: string;
  name: string;
  designation: string;
  specialization: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface PublicProjectDTO {
  id: string;
  slug: string;
  projectCode: string;
  isPublicPortfolio: boolean;
  title: string;
  category: ProjectCategory;
  subcategory: string;
  status: ProjectStatus;
  location: string;
  areaSqFt: number;
  duration: string;
  deliveryLabel: string;
  expectedHandoverDate: string | null;
  clientName: string;
  consultants: string;
  engineers: EngineerDTO[];
  summary: string;
  description: string;
  highlights: string[];
  specs: { label: string; value: string }[];
  coverImage: string;
  imageUrl: string;
  galleryImages: string[];
  beforeImage: string | null;
  afterImage: string | null;
  progressPercent: number;
  featured: boolean;
  displayOrder: number;
  milestones?: MilestoneDTO[];
  siteUpdates?: SiteUpdateDTO[];
}

export interface MilestoneDTO {
  id: string;
  projectId: string;
  orderIndex: number;
  stageKey: MilestoneStage;
  title: string;
  status: MilestoneStatus;
  progressPercent: number;
  targetDate: string | null;
  completedAt: string | null;
  notes: string | null;
  photos: string[];
}

export interface SiteUpdateDTO {
  id: string;
  projectId: string;
  title: string;
  summary: string;
  engineerName: string;
  photoUrls: string[];
  loggedAt: string;
}

export interface TestimonialDTO {
  id: string;
  clientName: string;
  designation: string;
  company: string;
  projectRef: string;
  rating: number;
  quote: string;
  featured: boolean;
  orderIndex: number;
}

const DEFAULT_STAGE_TITLES: Record<MilestoneStage, string> = {
  FOUNDATION: "Excavation & Foundation Engineering",
  STRUCTURE: "RCC Superstructure / Steel Framing",
  MEP: "Electrical, Plumbing & Fire MEP",
  FINISHING: "Architectural Facade & Interior Finishes",
  HANDOVER: "QA/QC Audit & Keys Handover",
};

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  return [];
}

function asSpecsArray(value: unknown): { label: string; value: string }[] {
  if (Array.isArray(value)) {
    return value.filter(
      (item): item is { label: string; value: string } =>
        Boolean(
          item &&
            typeof item === "object" &&
            typeof (item as { label?: unknown }).label === "string" &&
            typeof (item as { value?: unknown }).value === "string"
        )
    );
  }
  return [];
}

function mapPrismaEngineer(row: {
  id: string;
  name: string;
  designation: string;
  specialization: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: Date;
}): EngineerDTO {
  return {
    id: row.id,
    name: row.name,
    designation: row.designation,
    specialization: row.specialization,
    phone: row.phone,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapPrismaProject(
  row: Prisma.ProjectGetPayload<{
    include: { milestones: true; siteUpdates: true };
  }> & { engineers?: Parameters<typeof mapPrismaEngineer>[0][] }
): PublicProjectDTO {
  return {
    id: row.id,
    slug: row.slug,
    projectCode: row.projectCode,
    isPublicPortfolio: row.isPublicPortfolio,
    title: row.title,
    category: row.category,
    subcategory: row.subcategory,
    status: row.status,
    location: row.location,
    areaSqFt: row.areaSqFt,
    duration: row.duration,
    deliveryLabel: row.deliveryLabel,
    expectedHandoverDate: row.expectedHandoverDate ?? null,
    clientName: row.clientName,
    consultants: row.consultants,
    engineers: (row.engineers ?? []).map(mapPrismaEngineer),
    summary: row.summary,
    description: row.description,
    highlights: asStringArray(row.highlights),
    specs: asSpecsArray(row.specs),
    coverImage: row.coverImage,
    imageUrl: row.imageUrl || row.coverImage,
    galleryImages: asStringArray(row.galleryImages),
    beforeImage: row.beforeImage,
    afterImage: row.afterImage,
    progressPercent: row.progressPercent,
    featured: row.featured,
    displayOrder: row.displayOrder,
    milestones: row.milestones
      .slice()
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((m) => ({
        id: m.id,
        projectId: m.projectId,
        orderIndex: m.orderIndex,
        stageKey: m.stageKey,
        title: m.title,
        status: m.status,
        progressPercent: m.progressPercent,
        targetDate: m.targetDate,
        completedAt: m.completedAt,
        notes: m.notes,
        photos: asStringArray(m.photos),
      })),
    siteUpdates: row.siteUpdates
      .slice()
      .sort((a, b) => b.loggedAt.getTime() - a.loggedAt.getTime())
      .map((u) => ({
        id: u.id,
        projectId: u.projectId,
        title: u.title,
        summary: u.summary,
        engineerName: u.engineerName,
        photoUrls: asStringArray(u.photoUrls),
        loggedAt: u.loggedAt.toISOString(),
      })),
  };
}

function mapDevProject(
  p: DevProjectRecord,
  allEngineers: DevEngineerRecord[]
): PublicProjectDTO {
  const assignedEngineers = (p.engineerIds ?? [])
    .map((id) => allEngineers.find((e) => e.id === id))
    .filter((e): e is DevEngineerRecord => Boolean(e))
    .map((e) => ({
      id: e.id,
      name: e.name,
      designation: e.designation,
      specialization: e.specialization,
      phone: e.phone,
      isActive: e.isActive,
      createdAt: e.createdAt,
    }));

  return {
    ...p,
    imageUrl: p.coverImage,
    expectedHandoverDate: p.expectedHandoverDate ?? null,
    engineers: assignedEngineers,
    beforeImage: p.beforeImage ?? null,
    afterImage: p.afterImage ?? null,
  };
}

function isConnectivityFallbackError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const maybeErr = err as { name?: string; code?: string; message?: string };
  if (maybeErr.name === "PrismaClientInitializationError") return true;
  if (maybeErr.code === "P1001" || maybeErr.code === "P1002") return true;
  const msg = maybeErr.message || "";
  return (
    msg.includes("Can't reach database server") ||
    msg.includes("ECONNREFUSED") ||
    msg.includes("ETIMEDOUT")
  );
}

function shouldUseDevFallback(err?: unknown): boolean {
  if (!isDatabaseConfigured()) return true;
  if (
    process.env.NODE_ENV !== "production" &&
    err &&
    isConnectivityFallbackError(err)
  ) {
    console.warn(
      "[DataService] Database unreachable, falling back to local dev store:",
      err
    );
    return true;
  }
  return false;
}

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 75);
  return base || `project-${Date.now()}`;
}

function generateProjectCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(100 + Math.random() * 899);
  return `SC-${year}-${suffix}`;
}

/* ============================================================================
   ENGINEERS CRUD
   ============================================================================ */
export async function listEngineers(options?: {
  activeOnly?: boolean;
}): Promise<EngineerDTO[]> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.engineer.findMany({
        where: options?.activeOnly ? { isActive: true } : undefined,
        select: {
          id: true,
          name: true,
          designation: true,
          specialization: true,
          phone: true,
          isActive: true,
          createdAt: true,
        },
        orderBy: [{ createdAt: "asc" }, { name: "asc" }],
        take: 200,
      });
      return rows.map(mapPrismaEngineer);
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  return dev.engineers
    .filter((e) => (options?.activeOnly ? e.isActive : true))
    .map((e) => ({
      id: e.id,
      name: e.name,
      designation: e.designation,
      specialization: e.specialization,
      phone: e.phone,
      isActive: e.isActive,
      createdAt: e.createdAt,
    }));
}

export async function createEngineerRecord(input: {
  name: string;
  designation: string;
  specialization?: string | null;
  phone?: string | null;
  isActive?: boolean;
}): Promise<EngineerDTO> {
  if (isDatabaseConfigured()) {
    try {
      const created = await prisma.engineer.create({
        data: {
          name: input.name.trim(),
          designation: input.designation.trim(),
          specialization: input.specialization?.trim() || null,
          phone: input.phone?.trim() || null,
          isActive: input.isActive ?? true,
        },
      });
      return mapPrismaEngineer(created);
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const now = new Date().toISOString();
  const item: DevEngineerRecord = {
    id: `eng-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: input.name.trim(),
    designation: input.designation.trim(),
    specialization: input.specialization?.trim() || null,
    phone: input.phone?.trim() || null,
    isActive: input.isActive ?? true,
    createdAt: now,
    updatedAt: now,
  };
  dev.engineers.push(item);
  await writeDevStore(dev);
  return {
    id: item.id,
    name: item.name,
    designation: item.designation,
    specialization: item.specialization,
    phone: item.phone,
    isActive: item.isActive,
    createdAt: item.createdAt,
  };
}

export async function updateEngineerRecord(
  id: string,
  data: Partial<{
    name: string;
    designation: string;
    specialization: string | null;
    phone: string | null;
    isActive: boolean;
  }>
): Promise<EngineerDTO | null> {
  if (isDatabaseConfigured()) {
    try {
      const updated = await prisma.engineer.update({
        where: { id },
        data,
      });
      return mapPrismaEngineer(updated);
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const idx = dev.engineers.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  dev.engineers[idx] = {
    ...dev.engineers[idx],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await writeDevStore(dev);
  const e = dev.engineers[idx];
  return {
    id: e.id,
    name: e.name,
    designation: e.designation,
    specialization: e.specialization,
    phone: e.phone,
    isActive: e.isActive,
    createdAt: e.createdAt,
  };
}

export async function deleteEngineerRecord(id: string): Promise<boolean> {
  if (isDatabaseConfigured()) {
    try {
      const existing = await prisma.engineer.findUnique({
        where: { id },
        select: { id: true, name: true },
      });
      if (!existing) return false;

      // Safely disconnect from any linked projects before deleting
      await prisma.engineer.update({
        where: { id },
        data: { projects: { set: [] } },
      });
      await prisma.engineer.delete({ where: { id } });
      return true;
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const target = dev.engineers.find((e) => e.id === id);
  if (!target) return false;
  dev.engineers = dev.engineers.filter((e) => e.id !== id);
  dev.projects = dev.projects.map((p) => {
    const nextIds = (p.engineerIds ?? []).filter((eid) => eid !== id);
    const remainingNames = dev.engineers
      .filter((e) => nextIds.includes(e.id))
      .map((e) => e.name);
    const consultants =
      remainingNames.length > 0 && p.consultants.includes(target.name)
        ? remainingNames.join(", ")
        : p.consultants;
    return {
      ...p,
      engineerIds: nextIds,
      consultants,
    };
  });
  await writeDevStore(dev);
  return true;
}

/* ============================================================================
   PROJECTS, GALLERY & LIVE TRACKER
   ============================================================================ */
export async function listProjects(options?: {
  includePrivate?: boolean;
  category?: string;
  status?: string;
  query?: string;
}): Promise<PublicProjectDTO[]> {
  const filterRows = (items: PublicProjectDTO[]) => {
    const q = options?.query?.trim().toLowerCase();
    return items.filter((p) => {
      if (!options?.includePrivate && !p.isPublicPortfolio) return false;
      if (
        options?.category &&
        options.category !== "ALL" &&
        p.category !== options.category
      ) {
        return false;
      }
      if (
        options?.status &&
        options.status !== "ALL" &&
        p.status !== options.status
      ) {
        return false;
      }
      if (q) {
        const engineerText = p.engineers.map((e) => e.name).join(" ");
        const hay = `${p.title} ${p.location} ${p.subcategory} ${p.clientName} ${p.consultants} ${engineerText} ${p.projectCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.project.findMany({
        include: {
          milestones: {
            orderBy: { orderIndex: "asc" },
          },
          siteUpdates: {
            orderBy: { loggedAt: "desc" },
          },
          engineers: {
            select: {
              id: true,
              name: true,
              designation: true,
              specialization: true,
              phone: true,
              isActive: true,
              createdAt: true,
            },
          },
        },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
        take: 200,
      });
      return filterRows(rows.map(mapPrismaProject));
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  return filterRows(dev.projects.map((p) => mapDevProject(p, dev.engineers)));
}

export async function getProjectBySlug(
  slug: string
): Promise<PublicProjectDTO | null> {
  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.project.findUnique({
        where: { slug },
        include: { milestones: true, siteUpdates: true, engineers: true },
      });
      return row ? mapPrismaProject(row) : null;
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const found = dev.projects.find((p) => p.slug === slug);
  if (!found) return null;
  return mapDevProject(found, dev.engineers);
}

export async function getProjectByCode(
  code: string
): Promise<PublicProjectDTO | null> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;

  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.project.findFirst({
        where: { projectCode: { equals: normalized, mode: "insensitive" } },
        include: { milestones: true, siteUpdates: true, engineers: true },
      });
      return row ? mapPrismaProject(row) : null;
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const found = dev.projects.find(
    (p) => p.projectCode.toUpperCase() === normalized
  );
  if (!found) return null;
  return mapDevProject(found, dev.engineers);
}

export async function createProjectRecord(input: {
  slug?: string;
  projectCode?: string;
  isPublicPortfolio?: boolean;
  title: string;
  category: ProjectCategory;
  subcategory?: string;
  status?: ProjectStatus;
  location?: string;
  areaSqFt: number;
  duration?: string;
  deliveryLabel?: string;
  expectedHandoverDate?: string | null;
  clientName?: string;
  consultants?: string;
  engineerIds?: string[];
  summary?: string;
  description?: string;
  highlights?: string[];
  specs?: { label: string; value: string }[];
  coverImage?: string;
  imageUrl?: string;
  galleryImages?: string[];
  beforeImage?: string | null;
  afterImage?: string | null;
  progressPercent?: number;
  featured?: boolean;
}): Promise<PublicProjectDTO> {
  const status: ProjectStatus = input.status ?? "COMPLETED";
  const categoryLabel = PROJECT_CATEGORY_LABELS[input.category] || input.category;
  const resolvedCover =
    input.coverImage?.trim() || input.imageUrl?.trim() || "/images/ongoing.jpg";
  const resolvedLocation = input.location?.trim() || "Solapur, Maharashtra";
  const resolvedClient = input.clientName?.trim() || "Private Client";
  const resolvedDuration = input.duration?.trim() || "Turnkey Execution";
  const resolvedHandover = input.expectedHandoverDate?.trim() || null;
  const resolvedDeliveryLabel =
    input.deliveryLabel?.trim() ||
    (resolvedHandover
      ? `Target: ${resolvedHandover}`
      : status === "COMPLETED"
      ? `Delivered ${new Date().getFullYear()}`
      : status === "UPCOMING"
      ? "Upcoming Project"
      : "Ongoing Execution");
  const resolvedSubcategory =
    input.subcategory?.trim() || `${categoryLabel} Project`;
  const resolvedDescription =
    input.description?.trim() ||
    `${input.title.trim()} — ${categoryLabel.toLowerCase()} construction spanning ${input.areaSqFt.toLocaleString(
      "en-IN"
    )} sq.ft. at ${resolvedLocation}, executed by Surbhi Constructions Pvt. Ltd.`;
  const resolvedSummary =
    input.summary?.trim() || resolvedDescription.slice(0, 260);
  const resolvedProgress =
    input.progressPercent !== undefined
      ? input.progressPercent
      : status === "COMPLETED"
      ? 100
      : 0;
  const engineerIds = Array.from(new Set(input.engineerIds ?? []));
  const galleryImages =
    input.galleryImages && input.galleryImages.length > 0
      ? input.galleryImages
      : [resolvedCover];

  if (isDatabaseConfigured()) {
    try {
      const assignedEngineers =
        engineerIds.length > 0
          ? await prisma.engineer.findMany({
              where: { id: { in: engineerIds } },
            })
          : [];
      const resolvedConsultants =
        input.consultants?.trim() ||
        assignedEngineers.map((e) => e.name).join(", ") ||
        "Surbhi Engineering Team";

      let slug = input.slug?.trim() || slugifyTitle(input.title);
      const slugCollision = await prisma.project.findUnique({ where: { slug } });
      if (slugCollision) {
        slug = `${slug}-${Date.now().toString().slice(-5)}`;
      }

      let projectCode =
        input.projectCode?.trim().toUpperCase() || generateProjectCode();
      const codeCollision = await prisma.project.findUnique({
        where: { projectCode },
      });
      if (codeCollision) {
        projectCode = `${projectCode}-${Math.floor(10 + Math.random() * 89)}`;
      }

      const created = await prisma.project.create({
        data: {
          slug,
          projectCode,
          isPublicPortfolio: input.isPublicPortfolio ?? true,
          title: input.title.trim(),
          category: input.category,
          subcategory: resolvedSubcategory,
          status,
          location: resolvedLocation,
          areaSqFt: input.areaSqFt,
          duration: resolvedDuration,
          deliveryLabel: resolvedDeliveryLabel,
          expectedHandoverDate: resolvedHandover,
          clientName: resolvedClient,
          consultants: resolvedConsultants,
          summary: resolvedSummary,
          description: resolvedDescription,
          highlights:
            input.highlights && input.highlights.length > 0
              ? input.highlights
              : ["BIS & NBC compliant turnkey execution"],
          specs:
            input.specs && input.specs.length > 0
              ? input.specs
              : [
                  {
                    label: "Built-Up Area",
                    value: `${input.areaSqFt.toLocaleString("en-IN")} Sq.Ft.`,
                  },
                  { label: "Location", value: resolvedLocation },
                ],
          coverImage: resolvedCover,
          imageUrl: resolvedCover,
          galleryImages,
          beforeImage: input.beforeImage ?? null,
          afterImage: input.afterImage ?? null,
          progressPercent: resolvedProgress,
          featured: input.featured ?? false,
          engineers:
            assignedEngineers.length > 0
              ? { connect: assignedEngineers.map((e) => ({ id: e.id })) }
              : undefined,
          milestones: {
            create: MILESTONE_STAGES.map((stage, idx) => ({
              orderIndex: idx + 1,
              stageKey: stage,
              title: DEFAULT_STAGE_TITLES[stage],
              status:
                status === "COMPLETED"
                  ? "COMPLETED"
                  : idx === 0
                  ? "IN_PROGRESS"
                  : "PENDING",
              progressPercent: status === "COMPLETED" ? 100 : 0,
              photos: [],
            })),
          },
        },
        include: { milestones: true, siteUpdates: true, engineers: true },
      });
      return mapPrismaProject(created);
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const assignedEngineers = dev.engineers.filter((e) =>
    engineerIds.includes(e.id)
  );
  const resolvedConsultants =
    input.consultants?.trim() ||
    assignedEngineers.map((e) => e.name).join(", ") ||
    "Surbhi Engineering Team";

  let slug = input.slug?.trim() || slugifyTitle(input.title);
  if (dev.projects.some((p) => p.slug === slug)) {
    slug = `${slug}-${Date.now().toString().slice(-5)}`;
  }

  let projectCode =
    input.projectCode?.trim().toUpperCase() || generateProjectCode();
  if (dev.projects.some((p) => p.projectCode === projectCode)) {
    projectCode = `${projectCode}-${Math.floor(10 + Math.random() * 89)}`;
  }

  const id = `proj-${Date.now()}`;
  const now = new Date().toISOString();
  const record: DevProjectRecord = {
    id,
    slug,
    projectCode,
    isPublicPortfolio: input.isPublicPortfolio ?? true,
    title: input.title.trim(),
    category: input.category,
    subcategory: resolvedSubcategory,
    status,
    location: resolvedLocation,
    areaSqFt: input.areaSqFt,
    duration: resolvedDuration,
    deliveryLabel: resolvedDeliveryLabel,
    expectedHandoverDate: resolvedHandover,
    clientName: resolvedClient,
    consultants: resolvedConsultants,
    engineerIds: assignedEngineers.map((e) => e.id),
    summary: resolvedSummary,
    description: resolvedDescription,
    highlights:
      input.highlights && input.highlights.length > 0
        ? input.highlights
        : ["BIS & NBC compliant turnkey execution"],
    specs:
      input.specs && input.specs.length > 0
        ? input.specs
        : [
            {
              label: "Built-Up Area",
              value: `${input.areaSqFt.toLocaleString("en-IN")} Sq.Ft.`,
            },
            { label: "Location", value: resolvedLocation },
          ],
    coverImage: resolvedCover,
    galleryImages,
    beforeImage: input.beforeImage ?? null,
    afterImage: input.afterImage ?? null,
    progressPercent: resolvedProgress,
    featured: input.featured ?? false,
    displayOrder: 0,
    milestones: MILESTONE_STAGES.map((stage, idx) => ({
      id: `${id}-ms-${idx + 1}`,
      projectId: id,
      orderIndex: idx + 1,
      stageKey: stage,
      title: DEFAULT_STAGE_TITLES[stage],
      status:
        status === "COMPLETED"
          ? "COMPLETED"
          : idx === 0
          ? "IN_PROGRESS"
          : "PENDING",
      progressPercent: status === "COMPLETED" ? 100 : 0,
      targetDate: "",
      completedAt: null,
      notes: "",
      photos: [],
    })),
    siteUpdates: [],
    createdAt: now,
    updatedAt: now,
  };
  dev.projects.unshift(record);
  await writeDevStore(dev);
  return mapDevProject(record, dev.engineers);
}

export async function updateProjectRecord(
  id: string,
  data: Partial<{
    title: string;
    slug: string;
    projectCode: string;
    isPublicPortfolio: boolean;
    category: ProjectCategory;
    subcategory: string;
    status: ProjectStatus;
    location: string;
    areaSqFt: number;
    duration: string;
    deliveryLabel: string;
    expectedHandoverDate: string | null;
    clientName: string;
    consultants: string;
    engineerIds: string[];
    summary: string;
    description: string;
    highlights: string[];
    specs: { label: string; value: string }[];
    coverImage: string;
    imageUrl: string;
    galleryImages: string[];
    beforeImage: string | null;
    afterImage: string | null;
    progressPercent: number;
    featured: boolean;
  }>
): Promise<PublicProjectDTO | null> {
  const { engineerIds, imageUrl, ...rest } = data;
  const resolvedCover = rest.coverImage?.trim() || imageUrl?.trim();

  if (isDatabaseConfigured()) {
    try {
      let consultantsValue = rest.consultants;
      if (engineerIds !== undefined && consultantsValue === undefined) {
        const assigned =
          engineerIds.length > 0
            ? await prisma.engineer.findMany({
                where: { id: { in: engineerIds } },
              })
            : [];
        consultantsValue =
          assigned.map((e) => e.name).join(", ") || "Surbhi Engineering Team";
      }

      const prismaData: Prisma.ProjectUpdateInput = {
        ...rest,
        ...(consultantsValue !== undefined ? { consultants: consultantsValue } : {}),
        ...(resolvedCover
          ? { coverImage: resolvedCover, imageUrl: resolvedCover }
          : {}),
        ...(engineerIds !== undefined
          ? {
              engineers: {
                set: engineerIds.map((eid) => ({ id: eid })),
              },
            }
          : {}),
      };

      const updated = await prisma.project.update({
        where: { id },
        data: prismaData,
        include: { milestones: true, siteUpdates: true, engineers: true },
      });
      return mapPrismaProject(updated);
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const idx = dev.projects.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const existing = dev.projects[idx];
  const nextEngineerIds =
    engineerIds !== undefined ? engineerIds : existing.engineerIds;
  let consultantsValue = rest.consultants ?? existing.consultants;
  if (engineerIds !== undefined && rest.consultants === undefined) {
    const names = dev.engineers
      .filter((e) => nextEngineerIds.includes(e.id))
      .map((e) => e.name);
    consultantsValue = names.join(", ") || "Surbhi Engineering Team";
  }

  dev.projects[idx] = {
    ...existing,
    ...rest,
    ...(resolvedCover
      ? {
          coverImage: resolvedCover,
          galleryImages: rest.galleryImages ?? [resolvedCover],
        }
      : {}),
    consultants: consultantsValue,
    engineerIds: nextEngineerIds,
    updatedAt: new Date().toISOString(),
  };
  await writeDevStore(dev);
  return mapDevProject(dev.projects[idx], dev.engineers);
}

export async function deleteProjectRecord(id: string): Promise<boolean> {
  if (isDatabaseConfigured()) {
    try {
      await prisma.project.delete({ where: { id } });
      return true;
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const before = dev.projects.length;
  dev.projects = dev.projects.filter((p) => p.id !== id);
  await writeDevStore(dev);
  return dev.projects.length < before;
}

export async function updateMilestoneRecord(
  milestoneId: string,
  input: {
    status?: MilestoneStatus;
    progressPercent?: number;
    targetDate?: string | null;
    completedAt?: string | null;
    notes?: string | null;
    photos?: string[];
    recalculateProgress?: boolean;
  }
): Promise<{ milestone: MilestoneDTO; projectProgressPercent: number } | null> {
  const { recalculateProgress = true, ...data } = input;
  const normalizedData = { ...data };

  if (normalizedData.status === "COMPLETED") {
    if (normalizedData.progressPercent === undefined) {
      normalizedData.progressPercent = 100;
    }
    if (normalizedData.completedAt === undefined) {
      normalizedData.completedAt = new Date().toISOString().slice(0, 10);
    }
  } else if (normalizedData.status === "PENDING") {
    if (normalizedData.progressPercent === undefined) {
      normalizedData.progressPercent = 0;
    }
    if (normalizedData.completedAt === undefined) {
      normalizedData.completedAt = null;
    }
  } else if (normalizedData.status === "IN_PROGRESS") {
    if (normalizedData.completedAt === undefined) {
      normalizedData.completedAt = null;
    }
  }

  if (isDatabaseConfigured()) {
    try {
      const updated = await prisma.projectMilestone.update({
        where: { id: milestoneId },
        data: normalizedData,
      });

      const parent = await prisma.project.findUnique({
        where: { id: updated.projectId },
        select: { progressPercent: true },
      });
      let projectProgressPercent = parent?.progressPercent ?? 0;

      if (recalculateProgress) {
        const siblings = await prisma.projectMilestone.findMany({
          where: { projectId: updated.projectId },
        });
        if (siblings.length > 0) {
          projectProgressPercent = Math.round(
            siblings.reduce((sum, item) => sum + item.progressPercent, 0) /
              siblings.length
          );
          await prisma.project.update({
            where: { id: updated.projectId },
            data: { progressPercent: projectProgressPercent },
          });
        }
      }

      return {
        milestone: {
          id: updated.id,
          projectId: updated.projectId,
          orderIndex: updated.orderIndex,
          stageKey: updated.stageKey,
          title: updated.title,
          status: updated.status,
          progressPercent: updated.progressPercent,
          targetDate: updated.targetDate,
          completedAt: updated.completedAt,
          notes: updated.notes,
          photos: asStringArray(updated.photos),
        },
        projectProgressPercent,
      };
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  for (const project of dev.projects) {
    const mIdx = project.milestones.findIndex((m) => m.id === milestoneId);
    if (mIdx !== -1) {
      project.milestones[mIdx] = {
        ...project.milestones[mIdx],
        ...normalizedData,
        targetDate:
          normalizedData.targetDate !== undefined
            ? normalizedData.targetDate || ""
            : project.milestones[mIdx].targetDate,
        completedAt:
          normalizedData.completedAt !== undefined
            ? normalizedData.completedAt
            : project.milestones[mIdx].completedAt,
        notes:
          normalizedData.notes !== undefined
            ? normalizedData.notes || ""
            : project.milestones[mIdx].notes,
      };
      if (recalculateProgress && project.milestones.length > 0) {
        project.progressPercent = Math.round(
          project.milestones.reduce((s, m) => s + m.progressPercent, 0) /
            project.milestones.length
        );
      }
      project.updatedAt = new Date().toISOString();
      await writeDevStore(dev);
      const m = project.milestones[mIdx];
      return {
        milestone: {
          ...m,
          targetDate: m.targetDate || null,
          notes: m.notes || null,
        },
        projectProgressPercent: project.progressPercent,
      };
    }
  }
  return null;
}

export async function addSiteUpdateRecord(
  projectId: string,
  data: {
    title?: string;
    summary: string;
    engineerName: string;
    photoUrls: string[];
  }
): Promise<SiteUpdateDTO | null> {
  const resolvedTitle =
    data.title?.trim() ||
    (data.summary.trim().length > 60
      ? `${data.summary.trim().slice(0, 57)}...`
      : data.summary.trim());

  if (isDatabaseConfigured()) {
    try {
      const created = await prisma.siteUpdateLog.create({
        data: {
          projectId,
          title: resolvedTitle,
          summary: data.summary.trim(),
          engineerName: data.engineerName.trim(),
          photoUrls: data.photoUrls,
        },
      });
      return {
        id: created.id,
        projectId: created.projectId,
        title: created.title,
        summary: created.summary,
        engineerName: created.engineerName,
        photoUrls: asStringArray(created.photoUrls),
        loggedAt: created.loggedAt.toISOString(),
      };
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const project = dev.projects.find((p) => p.id === projectId);
  if (!project) return null;
  const entry = {
    id: `upd-${Date.now()}`,
    projectId,
    title: resolvedTitle,
    summary: data.summary.trim(),
    engineerName: data.engineerName.trim(),
    photoUrls: data.photoUrls,
    loggedAt: new Date().toISOString(),
  };
  project.siteUpdates.unshift(entry);
  project.updatedAt = entry.loggedAt;
  await writeDevStore(dev);
  return entry;
}

/* ============================================================================
   TESTIMONIALS, QUOTES & APPLICATIONS
   ============================================================================ */
export async function listTestimonials(): Promise<TestimonialDTO[]> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.testimonial.findMany({
        select: {
          id: true,
          clientName: true,
          designation: true,
          company: true,
          projectRef: true,
          rating: true,
          quote: true,
          featured: true,
          orderIndex: true,
        },
        orderBy: [{ orderIndex: "asc" }, { createdAt: "desc" }],
        take: 100,
      });
      return rows;
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  return dev.testimonials
    .slice()
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export async function createTestimonialRecord(
  data: Omit<TestimonialDTO, "id">
): Promise<TestimonialDTO> {
  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.testimonial.create({ data });
      return row;
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }
  const dev = await readDevStore();
  const now = new Date().toISOString();
  const item = {
    id: `test-${Date.now()}`,
    ...data,
    createdAt: now,
    updatedAt: now,
  };
  dev.testimonials.push(item);
  await writeDevStore(dev);
  return item;
}

export async function updateTestimonialRecord(
  id: string,
  data: Partial<Omit<TestimonialDTO, "id">>
): Promise<TestimonialDTO | null> {
  if (isDatabaseConfigured()) {
    try {
      return await prisma.testimonial.update({ where: { id }, data });
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }
  const dev = await readDevStore();
  const idx = dev.testimonials.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  dev.testimonials[idx] = {
    ...dev.testimonials[idx],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await writeDevStore(dev);
  return dev.testimonials[idx];
}

export async function deleteTestimonialRecord(id: string): Promise<boolean> {
  if (isDatabaseConfigured()) {
    try {
      await prisma.testimonial.delete({ where: { id } });
      return true;
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }
  const dev = await readDevStore();
  const len = dev.testimonials.length;
  dev.testimonials = dev.testimonials.filter((t) => t.id !== id);
  await writeDevStore(dev);
  return dev.testimonials.length < len;
}

export async function createQuoteRecord(input: {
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
}): Promise<DevQuoteRecord> {
  const referenceCode = `QT-${new Date().getFullYear()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  if (isDatabaseConfigured()) {
    try {
      const created = await prisma.quoteInquiry.create({
        data: {
          referenceCode,
          fullName: input.fullName,
          phone: input.phone,
          email: input.email,
          serviceType: input.serviceType,
          projectType: input.projectType,
          city: input.city,
          builtUpAreaSqFt: input.builtUpAreaSqFt ?? null,
          floors: input.floors ?? null,
          finishGrade: input.finishGrade ?? null,
          estimatedMinInr: input.estimatedMinInr ?? null,
          estimatedMaxInr: input.estimatedMaxInr ?? null,
          estimatedBreakdown: input.estimatedBreakdown
            ? (input.estimatedBreakdown as Prisma.InputJsonValue)
            : undefined,
          preferredCallbackDate: input.preferredCallbackDate ?? null,
          message: input.message,
          attachmentUrl: input.attachmentUrl ?? null,
          attachmentName: input.attachmentName ?? null,
        },
      });
      return {
        ...created,
        estimatedBreakdown:
          (created.estimatedBreakdown as Record<string, unknown> | null) ?? null,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      };
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const now = new Date().toISOString();
  const item: DevQuoteRecord = {
    id: `quote-${Date.now()}`,
    referenceCode,
    fullName: input.fullName,
    phone: input.phone,
    email: input.email,
    serviceType: input.serviceType,
    projectType: input.projectType,
    city: input.city,
    builtUpAreaSqFt: input.builtUpAreaSqFt ?? null,
    floors: input.floors ?? null,
    finishGrade: input.finishGrade ?? null,
    estimatedMinInr: input.estimatedMinInr ?? null,
    estimatedMaxInr: input.estimatedMaxInr ?? null,
    estimatedBreakdown: input.estimatedBreakdown ?? null,
    preferredCallbackDate: input.preferredCallbackDate ?? null,
    message: input.message,
    attachmentUrl: input.attachmentUrl ?? null,
    attachmentName: input.attachmentName ?? null,
    status: "NEW",
    adminNotes: null,
    createdAt: now,
    updatedAt: now,
  };
  dev.quotes.unshift(item);
  await writeDevStore(dev);
  return item;
}

export async function listQuotes(options?: {
  status?: string;
  query?: string;
}): Promise<DevQuoteRecord[]> {
  const filterItems = (items: DevQuoteRecord[]) => {
    const q = options?.query?.trim().toLowerCase();
    return items.filter((item) => {
      if (
        options?.status &&
        options.status !== "ALL" &&
        item.status !== options.status
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.referenceCode} ${item.fullName} ${item.email} ${item.phone} ${item.city} ${item.serviceType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.quoteInquiry.findMany({
        select: {
          id: true,
          referenceCode: true,
          fullName: true,
          phone: true,
          email: true,
          serviceType: true,
          projectType: true,
          city: true,
          builtUpAreaSqFt: true,
          floors: true,
          finishGrade: true,
          estimatedMinInr: true,
          estimatedMaxInr: true,
          estimatedBreakdown: true,
          preferredCallbackDate: true,
          message: true,
          attachmentUrl: true,
          attachmentName: true,
          status: true,
          adminNotes: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 200,
      });
      return filterItems(
        rows.map((r) => ({
          ...r,
          estimatedBreakdown:
            (r.estimatedBreakdown as Record<string, unknown> | null) ?? null,
          createdAt: r.createdAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
        }))
      );
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  return filterItems(dev.quotes);
}

export async function updateQuoteRecord(
  id: string,
  data: { status?: QuoteStatus; adminNotes?: string | null }
): Promise<DevQuoteRecord | null> {
  if (isDatabaseConfigured()) {
    try {
      const updated = await prisma.quoteInquiry.update({
        where: { id },
        data,
      });
      return {
        ...updated,
        estimatedBreakdown:
          (updated.estimatedBreakdown as Record<string, unknown> | null) ?? null,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      };
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const idx = dev.quotes.findIndex((q) => q.id === id);
  if (idx === -1) return null;
  dev.quotes[idx] = {
    ...dev.quotes[idx],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await writeDevStore(dev);
  return dev.quotes[idx];
}

export async function createApplicationRecord(input: {
  type: ApplicationType;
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
}): Promise<DevApplicationRecord> {
  const referenceCode = `AP-${new Date().getFullYear()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  if (isDatabaseConfigured()) {
    try {
      const created = await prisma.application.create({
        data: {
          referenceCode,
          ...input,
        },
      });
      return {
        ...created,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      };
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const now = new Date().toISOString();
  const item: DevApplicationRecord = {
    id: `app-${Date.now()}`,
    referenceCode,
    ...input,
    status: "NEW",
    adminNotes: null,
    createdAt: now,
    updatedAt: now,
  };
  dev.applications.unshift(item);
  await writeDevStore(dev);
  return item;
}

export async function listApplications(options?: {
  type?: string;
  status?: string;
}): Promise<DevApplicationRecord[]> {
  const filterItems = (items: DevApplicationRecord[]) =>
    items.filter((item) => {
      if (options?.type && options.type !== "ALL" && item.type !== options.type) {
        return false;
      }
      if (
        options?.status &&
        options.status !== "ALL" &&
        item.status !== options.status
      ) {
        return false;
      }
      return true;
    });

  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.application.findMany({
        select: {
          id: true,
          referenceCode: true,
          type: true,
          fullName: true,
          email: true,
          phone: true,
          companyName: true,
          roleOrCategory: true,
          experienceYears: true,
          gstNumber: true,
          documentUrl: true,
          documentName: true,
          notes: true,
          status: true,
          adminNotes: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 200,
      });
      return filterItems(
        rows.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
        }))
      );
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  return filterItems(dev.applications);
}

export async function updateApplicationRecord(
  id: string,
  data: { status?: ApplicationStatus; adminNotes?: string | null }
): Promise<DevApplicationRecord | null> {
  if (isDatabaseConfigured()) {
    try {
      const updated = await prisma.application.update({
        where: { id },
        data,
      });
      return {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      };
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const idx = dev.applications.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  dev.applications[idx] = {
    ...dev.applications[idx],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await writeDevStore(dev);
  return dev.applications[idx];
}

/* ============================================================================
   ADMIN USERS CRUD (never exposes passwordHash)
   ============================================================================ */
function mapAdminUserDto(row: {
  id: string;
  username: string;
  email: string | null;
  name: string;
  role: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}): AdminUserDTO {
  return {
    id: row.id,
    username: row.username,
    email: row.email ?? null,
    name: row.name,
    role: row.role,
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : row.createdAt,
    updatedAt:
      row.updatedAt instanceof Date
        ? row.updatedAt.toISOString()
        : row.updatedAt,
  };
}

export async function findDevAdminByIdentifier(
  identifier: string
): Promise<DevAdminUserRecord | null> {
  const dev = await readDevStore();
  const normalized = identifier.trim().toLowerCase();
  return (
    dev.adminUsers.find(
      (u) =>
        u.username.toLowerCase() === normalized ||
        (u.email && u.email.toLowerCase() === normalized)
    ) ?? null
  );
}

export async function listAdminUsers(): Promise<AdminUserDTO[]> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.adminUser.findMany({
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: [{ createdAt: "asc" }],
        take: 100,
      });
      return rows.map(mapAdminUserDto);
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  return dev.adminUsers.map(mapAdminUserDto);
}

export async function createAdminUserRecord(input: {
  username: string;
  password: string;
  name?: string;
  email?: string | null;
  role?: string;
}): Promise<AdminUserDTO> {
  const username = input.username.trim();
  const name = input.name?.trim() || username;
  const email = input.email?.trim() ? input.email.trim().toLowerCase() : null;
  const role = input.role || "SUPER_ADMIN";
  const passwordHash = await hashPassword(input.password);

  if (isDatabaseConfigured()) {
    try {
      const duplicate = await prisma.adminUser.findFirst({
        where: {
          OR: [
            { username: { equals: username, mode: "insensitive" } },
            ...(email
              ? [{ email: { equals: email, mode: "insensitive" as const } }]
              : []),
          ],
        },
        select: { id: true },
      });
      if (duplicate) {
        throw new AdminUserError(
          "An admin account with that username or email already exists.",
          409
        );
      }

      const created = await prisma.adminUser.create({
        data: {
          username,
          email,
          name,
          passwordHash,
          role,
        },
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      return mapAdminUserDto(created);
    } catch (err) {
      if (err instanceof AdminUserError) throw err;
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  if (
    dev.adminUsers.some(
      (u) =>
        u.username.toLowerCase() === username.toLowerCase() ||
        (email && u.email?.toLowerCase() === email)
    )
  ) {
    throw new AdminUserError(
      "An admin account with that username or email already exists.",
      409
    );
  }

  const now = new Date().toISOString();
  const item: DevAdminUserRecord = {
    id: `admin-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    username,
    email,
    name,
    passwordHash,
    role,
    createdAt: now,
    updatedAt: now,
  };
  dev.adminUsers.push(item);
  await writeDevStore(dev);
  return mapAdminUserDto(item);
}

export async function updateAdminUserRecord(
  id: string,
  data: {
    username?: string;
    password?: string;
    name?: string;
    email?: string | null;
    role?: string;
  }
): Promise<AdminUserDTO | null> {
  const cleanUsername = data.username?.trim();
  const cleanName = data.name?.trim();
  const cleanEmail =
    data.email === undefined
      ? undefined
      : data.email?.trim()
      ? data.email.trim().toLowerCase()
      : null;
  const newPasswordHash =
    data.password && data.password.length >= 6
      ? await hashPassword(data.password)
      : undefined;

  if (isDatabaseConfigured()) {
    try {
      const existing = await prisma.adminUser.findUnique({
        where: { id },
        select: { id: true, role: true },
      });
      if (!existing) return null;

      if (
        existing.role === "SUPER_ADMIN" &&
        data.role &&
        data.role !== "SUPER_ADMIN"
      ) {
        const superCount = await prisma.adminUser.count({
          where: { role: "SUPER_ADMIN" },
        });
        if (superCount <= 1) {
          throw new AdminUserError(
            "Cannot demote the last remaining Super Admin account.",
            400
          );
        }
      }

      if (cleanUsername || cleanEmail) {
        const collision = await prisma.adminUser.findFirst({
          where: {
            NOT: { id },
            OR: [
              ...(cleanUsername
                ? [{ username: { equals: cleanUsername, mode: "insensitive" as const } }]
                : []),
              ...(cleanEmail
                ? [{ email: { equals: cleanEmail, mode: "insensitive" as const } }]
                : []),
            ],
          },
          select: { id: true },
        });
        if (collision) {
          throw new AdminUserError(
            "Another admin account already uses that username or email.",
            409
          );
        }
      }

      const updated = await prisma.adminUser.update({
        where: { id },
        data: {
          ...(cleanUsername ? { username: cleanUsername } : {}),
          ...(cleanName ? { name: cleanName } : {}),
          ...(cleanEmail !== undefined ? { email: cleanEmail } : {}),
          ...(data.role ? { role: data.role } : {}),
          ...(newPasswordHash ? { passwordHash: newPasswordHash } : {}),
        },
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      return mapAdminUserDto(updated);
    } catch (err) {
      if (err instanceof AdminUserError) throw err;
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const idx = dev.adminUsers.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  const existing = dev.adminUsers[idx];

  if (
    existing.role === "SUPER_ADMIN" &&
    data.role &&
    data.role !== "SUPER_ADMIN"
  ) {
    const superCount = dev.adminUsers.filter(
      (u) => u.role === "SUPER_ADMIN"
    ).length;
    if (superCount <= 1) {
      throw new AdminUserError(
        "Cannot demote the last remaining Super Admin account.",
        400
      );
    }
  }

  if (
    cleanUsername &&
    dev.adminUsers.some(
      (u) =>
        u.id !== id && u.username.toLowerCase() === cleanUsername.toLowerCase()
    )
  ) {
    throw new AdminUserError(
      "Another admin account already uses that username.",
      409
    );
  }

  dev.adminUsers[idx] = {
    ...existing,
    username: cleanUsername || existing.username,
    name: cleanName || existing.name,
    email: cleanEmail !== undefined ? cleanEmail : existing.email,
    role: data.role || existing.role,
    passwordHash: newPasswordHash || existing.passwordHash,
    updatedAt: new Date().toISOString(),
  };
  await writeDevStore(dev);
  return mapAdminUserDto(dev.adminUsers[idx]);
}

export async function deleteAdminUserRecord(
  id: string,
  currentAdminId: string
): Promise<boolean> {
  if (id === currentAdminId) {
    throw new AdminUserError(
      "You cannot delete your own currently signed-in account.",
      400
    );
  }

  if (isDatabaseConfigured()) {
    try {
      const target = await prisma.adminUser.findUnique({
        where: { id },
        select: { id: true, role: true },
      });
      if (!target) return false;

      if (target.role === "SUPER_ADMIN") {
        const superCount = await prisma.adminUser.count({
          where: { role: "SUPER_ADMIN" },
        });
        if (superCount <= 1) {
          throw new AdminUserError(
            "Cannot delete the last remaining Super Admin account.",
            400
          );
        }
      }

      await prisma.adminUser.delete({ where: { id } });
      return true;
    } catch (err) {
      if (err instanceof AdminUserError) throw err;
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  const target = dev.adminUsers.find((u) => u.id === id);
  if (!target) return false;
  if (target.role === "SUPER_ADMIN") {
    const superCount = dev.adminUsers.filter(
      (u) => u.role === "SUPER_ADMIN"
    ).length;
    if (superCount <= 1) {
      throw new AdminUserError(
        "Cannot delete the last remaining Super Admin account.",
        400
      );
    }
  }
  dev.adminUsers = dev.adminUsers.filter((u) => u.id !== id);
  await writeDevStore(dev);
  return true;
}

/* ============================================================================
   ADMIN DASHBOARD SUMMARY COUNTS
   ============================================================================ */
export async function getAdminDashboardCounts(): Promise<AdminDashboardCounts> {
  if (isDatabaseConfigured()) {
    try {
      const [
        quotes,
        newQuotes,
        testimonials,
        applications,
        newApplications,
        adminUsers,
      ] = await Promise.all([
        prisma.quoteInquiry.count(),
        prisma.quoteInquiry.count({ where: { status: "NEW" } }),
        prisma.testimonial.count(),
        prisma.application.count(),
        prisma.application.count({ where: { status: "NEW" } }),
        prisma.adminUser.count(),
      ]);
      return {
        quotes,
        newQuotes,
        testimonials,
        applications,
        newApplications,
        adminUsers,
      };
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  return {
    quotes: dev.quotes.length,
    newQuotes: dev.quotes.filter((q) => q.status === "NEW").length,
    testimonials: dev.testimonials.length,
    applications: dev.applications.length,
    newApplications: dev.applications.filter((a) => a.status === "NEW").length,
    adminUsers: dev.adminUsers.length,
  };
}

/* ============================================================================
   HERO SHOWCASE SINGLETON
   ============================================================================ */
export async function getHeroShowcase(): Promise<HeroShowcaseDTO> {
  noStore();
  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.heroShowcase.findUnique({
        where: { id: "default" },
        select: {
          id: true,
          imageUrl: true,
          projectCode: true,
          statusLabel: true,
          title: true,
          subtitle: true,
          consultants: true,
          consultantRole: true,
          caseStudyHref: true,
          projectsCompletedValue: true,
          projectsCompletedLabel: true,
          projectsCompletedSubtitle: true,
          updatedAt: true,
        },
      });
      if (row) {
        return {
          ...row,
          projectsCompletedValue:
            row.projectsCompletedValue ||
            DEFAULT_HERO_SHOWCASE.projectsCompletedValue,
          projectsCompletedLabel:
            row.projectsCompletedLabel ||
            DEFAULT_HERO_SHOWCASE.projectsCompletedLabel,
          projectsCompletedSubtitle:
            row.projectsCompletedSubtitle ||
            DEFAULT_HERO_SHOWCASE.projectsCompletedSubtitle,
          updatedAt: row.updatedAt.toISOString(),
        };
      }
      return {
        ...DEFAULT_HERO_SHOWCASE,
        updatedAt: new Date().toISOString(),
      };
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  return {
    ...DEFAULT_HERO_SHOWCASE,
    ...dev.heroShowcase,
    projectsCompletedValue:
      dev.heroShowcase.projectsCompletedValue ||
      DEFAULT_HERO_SHOWCASE.projectsCompletedValue,
    projectsCompletedLabel:
      dev.heroShowcase.projectsCompletedLabel ||
      DEFAULT_HERO_SHOWCASE.projectsCompletedLabel,
    projectsCompletedSubtitle:
      dev.heroShowcase.projectsCompletedSubtitle ||
      DEFAULT_HERO_SHOWCASE.projectsCompletedSubtitle,
  };
}

export async function updateHeroShowcase(input: {
  imageUrl: string;
  projectCode: string;
  statusLabel: string;
  title: string;
  subtitle: string;
  consultants: string;
  consultantRole: string;
  caseStudyHref: string;
  projectsCompletedValue?: string;
  projectsCompletedLabel?: string;
  projectsCompletedSubtitle?: string;
}): Promise<HeroShowcaseDTO> {
  const payload = {
    imageUrl: input.imageUrl.trim(),
    projectCode: input.projectCode.trim().toUpperCase(),
    statusLabel: input.statusLabel.trim(),
    title: input.title.trim(),
    subtitle: input.subtitle.trim(),
    consultants: input.consultants.trim(),
    consultantRole: input.consultantRole.trim() || "Project Consultants",
    caseStudyHref: input.caseStudyHref.trim() || "/projects",
    projectsCompletedValue:
      input.projectsCompletedValue?.trim() ||
      DEFAULT_HERO_SHOWCASE.projectsCompletedValue,
    projectsCompletedLabel:
      input.projectsCompletedLabel?.trim() ||
      DEFAULT_HERO_SHOWCASE.projectsCompletedLabel,
    projectsCompletedSubtitle:
      input.projectsCompletedSubtitle?.trim() ||
      DEFAULT_HERO_SHOWCASE.projectsCompletedSubtitle,
  };

  if (isDatabaseConfigured()) {
    try {
      const upserted = await prisma.heroShowcase.upsert({
        where: { id: "default" },
        update: payload,
        create: {
          id: "default",
          ...payload,
        },
      });
      return {
        ...upserted,
        updatedAt: upserted.updatedAt.toISOString(),
      };
    } catch (err) {
      if (!shouldUseDevFallback(err)) throw err;
    }
  }

  const dev = await readDevStore();
  dev.heroShowcase = {
    id: "default",
    ...payload,
    updatedAt: new Date().toISOString(),
  };
  await writeDevStore(dev);
  return dev.heroShowcase;
}

export { DEFAULT_HERO_SHOWCASE, SEED_PROJECTS, SEED_TESTIMONIALS };
