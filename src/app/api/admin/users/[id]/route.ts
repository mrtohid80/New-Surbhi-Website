import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  createAdminToken,
  requireAdminApi,
} from "@/lib/auth";
import {
  AdminUserError,
  deleteAdminUserRecord,
  updateAdminUserRecord,
} from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { updateAdminUserSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateAdminUserSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = Object.values(parsed.error.flatten().fieldErrors)
        .flat()
        .find(Boolean);
      return NextResponse.json(
        {
          error: firstError || "Invalid admin update payload.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await updateAdminUserRecord(id, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { error: "Admin account not found." },
        { status: 404 }
      );
    }

    revalidatePublicSite();
    const response = NextResponse.json({ user: updated });

    // If the currently signed-in admin updated their own username/name/role, refresh JWT cookie seamlessly
    if (updated.id === auth.session.sub) {
      const refreshedToken = await createAdminToken({
        sub: updated.id,
        username: updated.username,
        email: updated.email ?? "",
        name: updated.name,
        role: updated.role,
      });
      attachSessionCookie(response, refreshedToken);
    }

    return response;
  } catch (err) {
    if (err instanceof AdminUserError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[PATCH /api/admin/users/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update admin account." },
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
    const deleted = await deleteAdminUserRecord(id, auth.session.sub);
    if (!deleted) {
      return NextResponse.json(
        { error: "Admin account not found." },
        { status: 404 }
      );
    }

    revalidatePublicSite();
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof AdminUserError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[DELETE /api/admin/users/[id]]", err);
    return NextResponse.json(
      { error: "Failed to delete admin account." },
      { status: 500 }
    );
  }
}
