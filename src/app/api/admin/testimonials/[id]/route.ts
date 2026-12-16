import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  deleteTestimonialRecord,
  updateTestimonialRecord,
} from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { updateTestimonialSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateTestimonialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid testimonial update payload." },
        { status: 400 }
      );
    }

    const updated = await updateTestimonialRecord(id, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { error: "Testimonial not found." },
        { status: 404 }
      );
    }
    revalidatePublicSite();
    return NextResponse.json({ testimonial: updated });
  } catch (err) {
    console.error("[PATCH /api/admin/testimonials/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update testimonial." },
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
    const deleted = await deleteTestimonialRecord(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Testimonial not found." },
        { status: 404 }
      );
    }
    revalidatePublicSite();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/admin/testimonials/[id]]", err);
    return NextResponse.json(
      { error: "Failed to delete testimonial." },
      { status: 500 }
    );
  }
}
