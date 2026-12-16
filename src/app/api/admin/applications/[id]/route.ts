import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { updateApplicationRecord } from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { updateApplicationSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid application update payload." },
        { status: 400 }
      );
    }

    const updated = await updateApplicationRecord(id, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }
    revalidatePublicSite();
    return NextResponse.json({ application: updated });
  } catch (err) {
    console.error("[PATCH /api/admin/applications/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update application." },
      { status: 500 }
    );
  }
}
