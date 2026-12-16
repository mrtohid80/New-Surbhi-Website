import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { updateMilestoneRecord } from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { updateMilestoneSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateMilestoneSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid milestone update payload." },
        { status: 400 }
      );
    }

    const result = await updateMilestoneRecord(id, parsed.data);
    if (!result) {
      return NextResponse.json(
        { error: "Milestone not found." },
        { status: 404 }
      );
    }
    revalidatePublicSite();
    return NextResponse.json({
      milestone: result.milestone,
      projectProgressPercent: result.projectProgressPercent,
    });
  } catch (err) {
    console.error("[PATCH /api/admin/milestones/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update milestone." },
      { status: 500 }
    );
  }
}
