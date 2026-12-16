import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { addSiteUpdateRecord } from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { createSiteUpdateSchema } from "@/lib/validations";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = createSiteUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid site update fields.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const update = await addSiteUpdateRecord(id, parsed.data);
    if (!update) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    revalidatePublicSite();
    return NextResponse.json({ update }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/projects/[id]/updates]", err);
    return NextResponse.json(
      { error: "Failed to add site update." },
      { status: 500 }
    );
  }
}
