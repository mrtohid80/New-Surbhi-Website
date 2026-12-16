import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { createEngineerRecord, listEngineers } from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { createEngineerSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const activeOnly = searchParams.get("activeOnly") === "true";
  const engineers = await listEngineers({ activeOnly });
  return NextResponse.json({ engineers });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createEngineerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid engineer details.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const engineer = await createEngineerRecord(parsed.data);
    revalidatePublicSite();
    return NextResponse.json({ engineer }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/engineers]", err);
    return NextResponse.json(
      { error: "Unable to create engineer record." },
      { status: 500 }
    );
  }
}
