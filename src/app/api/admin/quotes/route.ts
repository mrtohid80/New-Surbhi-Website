import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { listQuotes } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "ALL";
  const query = searchParams.get("q") || "";

  const quotes = await listQuotes({ status, query });
  return NextResponse.json({ quotes });
}
