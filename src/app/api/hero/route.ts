import { NextResponse } from "next/server";
import { getHeroShowcase } from "@/lib/data-service";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const hero = await getHeroShowcase();
    return NextResponse.json(
      { hero },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[GET /api/hero]", err);
    return NextResponse.json(
      { error: "Unable to load hero showcase." },
      { status: 500 }
    );
  }
}
