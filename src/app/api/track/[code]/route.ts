import { NextRequest, NextResponse } from "next/server";
import { getProjectByCode } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const project = await getProjectByCode(decodeURIComponent(code));

    if (!project) {
      return NextResponse.json(
        {
          error:
            "No active or archived project found matching that Project Code. Try SC-2026-042 or SC-2026-105.",
        },
        {
          status: 404,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    return NextResponse.json(
      {
        tracker: {
          projectCode: project.projectCode,
          title: project.title,
          category: project.category,
          subcategory: project.subcategory,
          status: project.status,
          location: project.location,
          areaSqFt: project.areaSqFt,
          duration: project.duration,
          deliveryLabel: project.deliveryLabel,
          expectedHandoverDate: project.expectedHandoverDate,
          clientName: project.clientName,
          consultants: project.consultants,
          engineers: project.engineers,
          coverImage: project.coverImage,
          progressPercent: project.progressPercent,
          isPublicPortfolio: project.isPublicPortfolio,
          slug: project.isPublicPortfolio ? project.slug : null,
          milestones: project.milestones ?? [],
          siteUpdates: project.siteUpdates ?? [],
        },
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (err) {
    console.error("[GET /api/track/[code]]", err);
    return NextResponse.json(
      { error: "Unable to look up project tracker." },
      { status: 500 }
    );
  }
}
