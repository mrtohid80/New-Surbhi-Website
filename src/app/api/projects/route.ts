import { NextRequest, NextResponse } from "next/server";
import { listProjects } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "ALL";
    const status = searchParams.get("status") || "ALL";
    const query = searchParams.get("q") || "";

    const projects = await listProjects({
      includePrivate: false,
      category: category.toUpperCase(),
      status: status.toUpperCase(),
      query,
    });

    return NextResponse.json(
      { projects },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[GET /api/projects]", err);
    return NextResponse.json(
      { error: "Unable to load projects." },
      { status: 500 }
    );
  }
}
