import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { deleteProjectRecord, updateProjectRecord } from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { updateProjectSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid project update fields.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await updateProjectRecord(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    revalidatePublicSite(updated.slug);
    return NextResponse.json({ project: updated });
  } catch (err) {
    console.error("[PATCH /api/admin/projects/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update project." },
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
    const deleted = await deleteProjectRecord(id);
    if (!deleted) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    revalidatePublicSite();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/admin/projects/[id]]", err);
    return NextResponse.json(
      { error: "Failed to delete project." },
      { status: 500 }
    );
  }
}
