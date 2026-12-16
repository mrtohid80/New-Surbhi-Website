import Link from "next/link";
import { Building2, Home, Phone, TriangleAlert } from "lucide-react";
import { COMPANY_INFO } from "@/lib/company";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[82vh] items-center justify-center overflow-hidden bg-obsidian px-4 py-16 text-white">
      <div className="blueprint-grid-bg pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative z-10 w-full max-w-2xl rounded-3xl border border-white/15 bg-navy-950/80 p-8 text-center shadow-2xl backdrop-blur-md sm:p-12">
        <span className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-4 py-1.5 font-display text-xs font-bold uppercase tracking-widest text-navy-950">
          <TriangleAlert className="h-3.5 w-3.5" />
          Error 404 &bull; Site Zone Restricted
        </span>

        {/* Architectural Crane SVG Illustration */}
        <div className="mx-auto my-8 max-w-[240px]">
          <svg
            viewBox="0 0 240 180"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <line x1="40" y1="170" x2="40" y2="40" stroke="#F59E0B" strokeWidth="4" />
            <line x1="40" y1="40" x2="200" y2="40" stroke="#F59E0B" strokeWidth="4" />
            <line x1="40" y1="80" x2="80" y2="40" stroke="#F59E0B" strokeWidth="2" />
            <line x1="40" y1="120" x2="120" y2="40" stroke="#F59E0B" strokeWidth="2" />
            <line x1="40" y1="160" x2="160" y2="40" stroke="#F59E0B" strokeWidth="2" />
            <line
              x1="160"
              y1="40"
              x2="160"
              y2="90"
              stroke="#E2E8F0"
              strokeWidth="2"
              strokeDasharray="3 2"
            />
            <rect x="130" y="90" width="60" height="35" rx="4" fill="#EA580C" />
            <text
              x="160"
              y="114"
              fill="#FFFFFF"
              fontWeight="900"
              fontSize="18"
              textAnchor="middle"
            >
              404
            </text>
            <line x1="10" y1="170" x2="230" y2="170" stroke="#475569" strokeWidth="3" />
            <rect x="70" y="145" width="40" height="25" fill="#F59E0B" rx="2" />
            <rect x="75" y="152" width="30" height="4" fill="#0B1E36" />
            <rect x="75" y="160" width="30" height="4" fill="#0B1E36" />
          </svg>
        </div>

        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
          Blueprint <span className="text-amber-400">Not Found</span>
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
          The structural elevation, project record, or route you requested does
          not exist in our master site plan or has been relocated.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 font-display text-sm font-bold text-navy-950 hover:bg-amber-400 transition"
          >
            <Home className="h-4 w-4" />
            <span>Return to Homepage</span>
          </Link>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3 font-display text-sm font-semibold text-white hover:bg-white hover:text-navy-950 transition"
          >
            <Building2 className="h-4 w-4" />
            <span>View Portfolio</span>
          </Link>
          <a
            href={COMPANY_INFO.phoneHref}
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3 font-display text-sm font-semibold text-white hover:bg-white hover:text-navy-950 transition"
          >
            <Phone className="h-4 w-4 text-amber-400" />
            <span>{COMPANY_INFO.phone}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
