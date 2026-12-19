import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getHeroShowcase, updateHeroShowcase } from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { updateHeroShowcaseSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const hero = await getHeroShowcase();
  return NextResponse.json(
    { hero },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = updateHeroShowcaseSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = Object.values(parsed.error.flatten().fieldErrors)
        .flat()
        .find(Boolean);
      return NextResponse.json(
        {
          error: firstError || "Invalid Hero Showcase fields.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const hero = await updateHeroShowcase(parsed.data);
    revalidatePublicSite();
    return NextResponse.json(
      { hero },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[PATCH /api/admin/hero]", err);
    return NextResponse.json(
      { error: "Failed to save Hero Showcase settings." },
      { status: 500 }
    );
  }
}
