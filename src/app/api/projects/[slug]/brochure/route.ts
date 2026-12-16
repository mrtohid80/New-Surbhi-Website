import { NextRequest, NextResponse } from "next/server";
import { getProjectBySlug } from "@/lib/data-service";
import { generateProjectBrochurePdf } from "@/lib/pdf";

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

    const pdfBytes = await generateProjectBrochurePdf(project);
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Surbhi-${project.projectCode}-${project.slug}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[GET /api/projects/[slug]/brochure]", err);
    return NextResponse.json(
      { error: "Unable to generate project PDF brochure." },
      { status: 500 }
    );
  }
}
