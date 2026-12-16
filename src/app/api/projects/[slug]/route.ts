import { NextRequest, NextResponse } from "next/server";
import { getProjectBySlug } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const project = await getProjectBySlug(slug);
    if (!project || !project.isPublicPortfolio) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    return NextResponse.json({ project });
  } catch (err) {
    console.error("[GET /api/projects/[slug]]", err);
    return NextResponse.json(
      { error: "Unable to load project details." },
      { status: 500 }
    );
  }
}
