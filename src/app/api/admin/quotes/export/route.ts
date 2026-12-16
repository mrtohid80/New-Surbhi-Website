import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { listQuotes } from "@/lib/data-service";

export const dynamic = "force-dynamic";

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  // Mitigate spreadsheet formula injection (CWE-1236)
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "ALL";
  const query = searchParams.get("q") || "";

  const quotes = await listQuotes({ status, query });

  const headers = [
    "Reference Code",
    "Status",
    "Full Name",
    "Phone",
    "Email",
    "Service Type",
    "Project Type",
    "Site Location",
    "Area (Sq.Ft.)",
    "Floors",
    "Finish Grade",
    "Estimate Min (INR)",
    "Estimate Max (INR)",
    "Preferred Callback",
    "Message",
    "Attachment URL",
    "Admin Notes",
    "Submitted At",
  ];

  const rows = quotes.map((q) =>
    [
      q.referenceCode,
      q.status,
      q.fullName,
      q.phone,
      q.email,
      q.serviceType,
      q.projectType,
      q.city,
      q.builtUpAreaSqFt ?? "",
      q.floors ?? "",
      q.finishGrade ?? "",
      q.estimatedMinInr ?? "",
      q.estimatedMaxInr ?? "",
      q.preferredCallbackDate ?? "",
      q.message,
      q.attachmentUrl ?? "",
      q.adminNotes ?? "",
      q.createdAt,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  const csvContent = [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="surbhi-leads-${status.toLowerCase()}-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
