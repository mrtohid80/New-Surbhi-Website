import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { storeUploadedFile } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided under the 'file' field." },
        { status: 400 }
      );
    }

    const asset = await storeUploadedFile(file, { imagesOnly: true });
    return NextResponse.json({ asset, url: asset.url }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Image upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
