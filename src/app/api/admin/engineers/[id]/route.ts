import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  deleteEngineerRecord,
  updateEngineerRecord,
} from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { updateEngineerSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateEngineerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid engineer update details.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await updateEngineerRecord(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Engineer not found." }, { status: 404 });
    }
    revalidatePublicSite();
    return NextResponse.json({ engineer: updated });
  } catch (err) {
    console.error("[PATCH /api/admin/engineers/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update engineer." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const deleted = await deleteEngineerRecord(id);
    if (!deleted) {
      return NextResponse.json({ error: "Engineer not found." }, { status: 404 });
    }
    revalidatePublicSite();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/admin/engineers/[id]]", err);
    return NextResponse.json(
      { error: "Failed to delete engineer." },
      { status: 500 }
    );
  }
}
