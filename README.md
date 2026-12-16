# SURBHI CONSTRUCTIONS PVT. LTD. — Full-Stack Web Platform

> **"Building Quality. Creating Trust."** — Builders & Engineers • Solapur & Maharashtra (`ESTD. 2020`)

Production-ready, full-stack construction engineering and client management platform built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lenis**, and **Prisma (PostgreSQL)**.

---

## Architecture & Tech Stack

- **Framework:** Next.js 15 App Router + TypeScript (React 19)
- **Styling & Design System:** Tailwind CSS mapped to centralized CSS design tokens (`--obsidian`, `--navy-*`, `--accent-*`, `--surface-*`) with **Space Grotesk**, **Inter**, and **JetBrains Mono** typography.
- **Animations:** Framer Motion (`layoutId` shared filters, masked headline reveals, animated count-up metrics, `prefers-reduced-motion` compliant) + Lenis smooth scrolling + scroll progress indicator.
- **Database & ORM:** PostgreSQL (Supabase / Neon) with Prisma ORM (`prisma/schema.prisma` & `prisma/seed.ts`).
- **Auth & Security:** HTTP-only signed JWT cookies (`jose` + `bcryptjs`) protecting `/admin` and `/api/admin/*`, Zod payload validation, IP rate limiting, formula-safe CSV export, and security headers in `next.config.ts`.
- **Documents & Media:** `pdf-lib` real PDF dossier generator (`/api/brochure` & `/api/projects/[slug]/brochure`), Cloudinary / Supabase Storage uploads (`/api/upload`), and Resend email notifications.

---

## Key Features Implemented

1. **Editorial Architectural Homepage (`/`):** Full-viewport hero with parallax backdrop, animated trust metrics, BIS/NBC compliance strip, About & Vision/Mission, 8 interactive service disciplines, Before/After comparison slider, 5-step *"How We Build"* process, verified testimonials carousel, FAQ accordion, and Solapur HQ Google Map + multi-step quote form.
2. **Dynamic Project Portfolio (`/projects` & `/projects/[slug]`):** Filterable by Category (`RESIDENTIAL`, `COMMERCIAL`, `INDUSTRIAL`, `INFRASTRUCTURE`), Status (`COMPLETED`, `ONGOING`, `UPCOMING`), and live search, with dynamic OpenGraph case studies, lightbox viewer, and downloadable PDF brochures.
3. **Interactive Construction Cost Estimator (`/estimate`):** Instant sq.ft. / floor / grade calculator showing itemized Structure, Finishing, MEP, and Engineering breakdowns with one-click *"Lock This Estimate & Request Detailed Quote"*.
4. **Client Project Progress Tracker (`/track`):** Enter a Project Code (demo codes: `SC-2026-042`, `SC-2026-105`, `SC-2026-031`, `SC-2025-027`) to view the 5-stage milestone timeline (`Foundation → Structure → MEP → Finishing → Handover`), completion percentage bar, engineer logs, and site photos—supporting private client-only builds (`isPublicPortfolio: false`).
5. **Careers & Vendor Registration (`/careers`):** Dedicated intake portal for civil engineering candidates and trade/material vendors (with GSTIN and PDF resume/profile upload).
6. **Protected Admin CRM (`/admin`):** Manage Quote Leads + CSV export (`/api/admin/quotes/export`), Projects CRUD + milestone & site photo publisher, Testimonials CRUD, and Career/Vendor applications.

---

## Local Development Setup

### 1. Install Dependencies & Generate Prisma Client

```bash
npm install
npx prisma generate
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

> **Local Dev Fallbacks:** If `DATABASE_URL`, `RESEND_API_KEY`, or Cloudinary/Supabase storage keys are not set yet in `.env.local`, the app gracefully runs locally using the canonical dataset in `src/lib/seed-data.ts` + `.local-dev-store.json`, logs emails to the console, and stores dev uploads in `public/uploads/`.

### 3. Push Database Schema & Seed (PostgreSQL)

Once `DATABASE_URL` points to your PostgreSQL instance (local, Neon, or Supabase):

```bash
npx prisma db push
npm run prisma:seed
```

**Default Seeded Admin Credentials** (override via `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env.local` before running `npm run prisma:seed`):
- **Email:** `admin@surbhiconstruction.com`
- **Password:** `ChangeMeSurbhi2026!`
- **Login URL:** `/admin/login`

### 4. Start Development Server

```bash
npm run dev
```

---

## Vercel Deployment Checklist

1. Import the GitHub repository (`mrtohid80/Surbhi-Construction`) into Vercel and select branch `upgrade/fullstack-nextjs` (or merge into `main`).
2. Add environment variables in Vercel Project Settings:
   - `DATABASE_URL` (Supabase/Neon pooled connection string)
   - `JWT_SECRET` (32+ char random string)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`
   - `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_ALERT_EMAIL`
   - `CLOUDINARY_*` or `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL`
3. Run `npx prisma db push && npm run prisma:seed` against your production database once.
4. Build Command: `npm run build` (`prisma generate && next build`).

---

## Official Contact Details

- **Company:** Surbhi Constructions Pvt. Ltd.
- **Address:** KMC Complex, In Front of Pangal School, Solapur - 413005, Maharashtra
- **Phone / WhatsApp:** `+91 91759 42589`
- **Email:** `surbhiconstruction555@gmail.com`
- **Instagram:** `@surbhiconstruction555`
