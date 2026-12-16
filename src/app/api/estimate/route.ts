import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  calculateConstructionEstimate,
  estimateInputSchema,
} from "@/lib/validations";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`estimate:${ip}`, 40, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many calculation requests. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await request.json();
    const parsed = estimateInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid estimator parameters.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const breakdown = calculateConstructionEstimate(parsed.data);
    return NextResponse.json({ input: parsed.data, breakdown });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }
}
