import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  createTestimonialRecord,
  listTestimonials,
} from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { createTestimonialSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const testimonials = await listTestimonials();
  return NextResponse.json({ testimonials });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createTestimonialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid testimonial payload." },
        { status: 400 }
      );
    }

    const testimonial = await createTestimonialRecord(parsed.data);
    revalidatePublicSite();
    return NextResponse.json({ testimonial }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/testimonials]", err);
    return NextResponse.json(
      { error: "Failed to create testimonial." },
      { status: 500 }
    );
  }
}
