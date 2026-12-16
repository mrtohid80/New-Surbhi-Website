import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { updateQuoteRecord } from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { updateQuoteSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateQuoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid quote update payload." },
        { status: 400 }
      );
    }

    const updated = await updateQuoteRecord(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Quote lead not found." }, { status: 404 });
    }
    revalidatePublicSite();
    return NextResponse.json({ quote: updated });
  } catch (err) {
    console.error("[PATCH /api/admin/quotes/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update quote lead." },
      { status: 500 }
    );
  }
}
