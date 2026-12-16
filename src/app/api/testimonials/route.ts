import { NextResponse } from "next/server";
import { listTestimonials } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const testimonials = await listTestimonials();
    return NextResponse.json({ testimonials });
  } catch (err) {
    console.error("[GET /api/testimonials]", err);
    return NextResponse.json(
      { error: "Unable to load testimonials." },
      { status: 500 }
    );
  }
}
