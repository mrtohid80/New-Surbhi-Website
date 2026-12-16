import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Building2, HardHat } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { COMPANY_INFO } from "@/lib/company";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }
  const { next } = await searchParams;

  return (
    <div className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-obsidian px-4 pt-28 pb-16">
      <div className="blueprint-grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-amber-400 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Surbhi Constructions Website</span>
        </Link>

        <div className="overflow-hidden rounded-2xl border border-white/15 bg-white shadow-2xl">
          {/* Architectural Header Strip */}
          <div className="border-b border-amber-500/30 bg-gradient-to-r from-obsidian via-navy-950 to-navy-900 px-7 py-6 text-white">
            <div className="flex items-center gap-3.5">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-amber-400/50 bg-black">
                <Image
                  src={COMPANY_INFO.logoPath}
                  alt={COMPANY_INFO.name}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-widest text-amber-400">
                  <HardHat className="h-3 w-3" />
                  Command &amp; Site Console
                </span>
                <h1 className="mt-0.5 font-display text-xl font-bold text-white">
                  {COMPANY_INFO.shortName} Admin
                </h1>
              </div>
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-300">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>
                Manage Gallery Photos, Engineers, Live Project Tracking &amp;
                Leads — zero code changes required.
              </span>
            </p>
          </div>

          <div className="p-7 sm:p-8">
            <AdminLoginForm nextPath={next || "/admin"} />
          </div>
        </div>
      </div>
    </div>
  );
}
