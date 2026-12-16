import { NextResponse } from "next/server";
import { generateCompanyBrochurePdf } from "@/lib/pdf";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const pdfBytes = await generateCompanyBrochurePdf();
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          'attachment; filename="Surbhi_Constructions_Corporate_Profile.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[GET /api/brochure]", err);
    return NextResponse.json(
      { error: "Unable to generate corporate brochure PDF." },
      { status: 500 }
    );
  }
}
