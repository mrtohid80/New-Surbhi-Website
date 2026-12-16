import { Prisma, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEFAULT_HERO_SHOWCASE,
  SEED_ENGINEERS,
  SEED_PROJECTS,
  SEED_TESTIMONIALS,
} from "../src/lib/seed-data";

const prisma = new PrismaClient();

const DEMO_ENGINEER_IDS = ["eng-rohan-deshpande", "eng-sneha-kulkarni"];
const DEMO_ENGINEER_NAMES = [
  "Er. Rohan Deshpande",
  "Ar. Sneha Kulkarni",
  "Er. Verification Test",
];

async function main() {
  console.log("Seeding Surbhi Constructions Pvt. Ltd. PostgreSQL database...");

  const adminUsername = process.env.ADMIN_USERNAME?.trim() || "Jafar";
  const adminPassword = process.env.ADMIN_PASSWORD?.trim() || "Badeghar";
  const adminEmail =
    process.env.ADMIN_EMAIL?.trim() || "jafar@surbhiconstruction.com";
  const adminName = process.env.ADMIN_NAME?.trim() || "Er. Jafar Badeghar";

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const existingAdmin = await prisma.adminUser.findFirst({
    where: {
      OR: [
        { username: { equals: adminUsername, mode: "insensitive" } },
        ...(adminEmail
          ? [{ email: { equals: adminEmail, mode: "insensitive" as const } }]
          : []),
      ],
    },
  });

  if (existingAdmin) {
    await prisma.adminUser.update({
      where: { id: existingAdmin.id },
      data: {
        username: adminUsername,
        email: adminEmail.toLowerCase(),
        name: adminName,
        passwordHash,
        role: "SUPER_ADMIN",
      },
    });
  } else {
    await prisma.adminUser.create({
      data: {
        username: adminUsername,
        email: adminEmail.toLowerCase(),
        name: adminName,
        passwordHash,
        role: "SUPER_ADMIN",
      },
    });
  }
  console.log(`✓ Super Admin synced: ${adminUsername}`);

  // Remove any previously seeded demo/fake engineers cleanly
  const demoEngineers = await prisma.engineer.findMany({
    where: {
      OR: [
        { id: { in: DEMO_ENGINEER_IDS } },
        { name: { in: DEMO_ENGINEER_NAMES } },
      ],
    },
    select: { id: true },
  });
  for (const demo of demoEngineers) {
    await prisma.engineer.update({
      where: { id: demo.id },
      data: { projects: { set: [] } },
    });
    await prisma.engineer.delete({ where: { id: demo.id } });
  }
  if (demoEngineers.length > 0) {
    console.log(`✓ Removed ${demoEngineers.length} demo engineer record(s)`);
  }

  // Sync authentic Surbhi company engineers
  for (const eng of SEED_ENGINEERS) {
    await prisma.engineer.upsert({
      where: { id: eng.id },
      update: {
        name: eng.name,
        designation: eng.designation,
        specialization: eng.specialization,
        phone: eng.phone,
        isActive: eng.isActive,
      },
      create: {
        id: eng.id,
        name: eng.name,
        designation: eng.designation,
        specialization: eng.specialization,
        phone: eng.phone,
        isActive: eng.isActive,
      },
    });
  }
  console.log(`✓ Synced ${SEED_ENGINEERS.length} authentic company engineers`);

  for (const projectData of SEED_PROJECTS) {
    const { milestones, siteUpdates, engineerIds = [], ...projectFields } =
      projectData;

    const project = await prisma.project.upsert({
      where: { slug: projectFields.slug },
      update: {
        ...projectFields,
        imageUrl: projectFields.coverImage,
        expectedHandoverDate: projectFields.expectedHandoverDate ?? null,
        highlights: projectFields.highlights,
        specs: projectFields.specs as unknown as Prisma.InputJsonValue,
        galleryImages: projectFields.galleryImages,
        engineers: {
          set: engineerIds.map((id) => ({ id })),
        },
      },
      create: {
        ...projectFields,
        imageUrl: projectFields.coverImage,
        expectedHandoverDate: projectFields.expectedHandoverDate ?? null,
        highlights: projectFields.highlights,
        specs: projectFields.specs as unknown as Prisma.InputJsonValue,
        galleryImages: projectFields.galleryImages,
        engineers: {
          connect: engineerIds.map((id) => ({ id })),
        },
      },
    });

    for (const ms of milestones) {
      await prisma.projectMilestone.upsert({
        where: {
          projectId_stageKey: {
            projectId: project.id,
            stageKey: ms.stageKey,
          },
        },
        update: {
          orderIndex: ms.orderIndex,
          title: ms.title,
          status: ms.status,
          progressPercent: ms.progressPercent,
          targetDate: ms.targetDate,
          completedAt: ms.completedAt,
          notes: ms.notes,
          photos: ms.photos,
        },
        create: {
          projectId: project.id,
          orderIndex: ms.orderIndex,
          stageKey: ms.stageKey,
          title: ms.title,
          status: ms.status,
          progressPercent: ms.progressPercent,
          targetDate: ms.targetDate,
          completedAt: ms.completedAt,
          notes: ms.notes,
          photos: ms.photos,
        },
      });
    }

    const existingUpdates = await prisma.siteUpdateLog.count({
      where: { projectId: project.id },
    });
    if (existingUpdates === 0 && siteUpdates.length > 0) {
      await prisma.siteUpdateLog.createMany({
        data: siteUpdates.map((u) => ({
          projectId: project.id,
          title: u.title,
          summary: u.summary,
          engineerName: u.engineerName,
          photoUrls: u.photoUrls,
          loggedAt: new Date(u.loggedAt),
        })),
      });
    }
  }
  console.log(`✓ Seeded ${SEED_PROJECTS.length} projects & milestone timelines`);

  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({
      data: SEED_TESTIMONIALS.map((t) => ({
        clientName: t.clientName,
        designation: t.designation,
        company: t.company,
        projectRef: t.projectRef,
        rating: t.rating,
        quote: t.quote,
        featured: t.featured,
        orderIndex: t.orderIndex,
      })),
    });
    console.log(`✓ Seeded ${SEED_TESTIMONIALS.length} testimonials`);
  }

  const existingQuotes = await prisma.quoteInquiry.count();
  if (existingQuotes === 0) {
    await prisma.quoteInquiry.create({
      data: {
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
        preferredCallbackDate: "2026-12-20",
        message:
          "Looking for turnkey G+1 duplex construction near Jule Solapur with contemporary elevation.",
        status: "NEW",
      },
    });
    console.log("✓ Seeded sample quote lead");
  }

  const existingApps = await prisma.application.count();
  if (existingApps === 0) {
    await prisma.application.createMany({
      data: [
        {
          referenceCode: "AP-2026-201",
          type: "CAREER",
          fullName: "Rohan Deshpande",
          email: "rohan.civil@example.com",
          phone: "+91 97654 11223",
          roleOrCategory: "Site Civil Engineer",
          experienceYears: 4,
          notes:
            "B.E. Civil from WIT Solapur, 4 years experience in RCC residential execution.",
          status: "REVIEWING",
        },
        {
          referenceCode: "AP-2026-202",
          type: "VENDOR",
          fullName: "Mahesh Birajdar",
          email: "sales@birajdarrcc.example.com",
          phone: "+91 94230 88990",
          companyName: "Birajdar Ready-Mix & Aggregates",
          roleOrCategory: "RMC & Cement Supplier",
          experienceYears: 9,
          gstNumber: "27AABCU9603R1ZM",
          notes: "Supplying M20-M40 certified RMC across Solapur district.",
          status: "NEW",
        },
      ],
    });
    console.log("✓ Seeded sample career & vendor applications");
  }

  await prisma.heroShowcase.upsert({
    where: { id: "default" },
    update: {},
    create: DEFAULT_HERO_SHOWCASE,
  });
  console.log("✓ Synced default HeroShowcase singleton");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
