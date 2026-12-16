import { NextRequest, NextResponse } from "next/server";
import { createQuoteRecord } from "@/lib/data-service";
import { sendQuoteEmails } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createQuoteSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`quote:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many quote submissions from this network. Please call +91 91759 42589 or try again shortly.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await request.json();
    const parsed = createQuoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check the highlighted form fields.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const quote = await createQuoteRecord(parsed.data);
    await sendQuoteEmails({
      referenceCode: quote.referenceCode,
      fullName: quote.fullName,
      email: quote.email,
      phone: quote.phone,
      serviceType: quote.serviceType,
      projectType: quote.projectType,
      city: quote.city,
      builtUpAreaSqFt: quote.builtUpAreaSqFt,
      floors: quote.floors,
      finishGrade: quote.finishGrade,
      estimatedMinInr: quote.estimatedMinInr,
      estimatedMaxInr: quote.estimatedMaxInr,
      preferredCallbackDate: quote.preferredCallbackDate,
      message: quote.message,
      attachmentUrl: quote.attachmentUrl,
    });

    return NextResponse.json(
      {
        success: true,
        referenceCode: quote.referenceCode,
        quoteId: quote.id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/quotes]", err);
    return NextResponse.json(
      { error: "Unable to submit quote request. Please try again." },
      { status: 500 }
    );
  }
}
