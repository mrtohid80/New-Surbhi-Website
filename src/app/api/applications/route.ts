import { NextRequest, NextResponse } from "next/server";
import { createApplicationRecord } from "@/lib/data-service";
import { sendApplicationEmails } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createApplicationSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`application:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many application submissions. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await request.json();
    const parsed = createApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review the highlighted application fields.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const app = await createApplicationRecord(parsed.data);
    await sendApplicationEmails({
      referenceCode: app.referenceCode,
      type: app.type,
      fullName: app.fullName,
      email: app.email,
      phone: app.phone,
      companyName: app.companyName,
      roleOrCategory: app.roleOrCategory,
    });

    return NextResponse.json(
      {
        success: true,
        referenceCode: app.referenceCode,
        applicationId: app.id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/applications]", err);
    return NextResponse.json(
      { error: "Unable to submit application." },
      { status: 500 }
    );
  }
}
