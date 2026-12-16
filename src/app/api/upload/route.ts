import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { storeUploadedFile } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`upload:${ip}`, 15, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit exceeded. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided under 'file' field." },
        { status: 400 }
      );
    }

    const asset = await storeUploadedFile(file);
    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "File upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
