import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  AdminUserError,
  createAdminUserRecord,
  listAdminUsers,
} from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { createAdminUserSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const users = await listAdminUsers();
  return NextResponse.json({ users });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createAdminUserSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = Object.values(parsed.error.flatten().fieldErrors)
        .flat()
        .find(Boolean);
      return NextResponse.json(
        {
          error: firstError || "Invalid admin user details.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const user = await createAdminUserRecord(parsed.data);
    revalidatePublicSite();
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    if (err instanceof AdminUserError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[POST /api/admin/users]", err);
    return NextResponse.json(
      { error: "Unable to create admin account." },
      { status: 500 }
    );
  }
}
