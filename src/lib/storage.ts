import { createHash } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const ALLOWED_ALL_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export type StorageProvider =
  | "cloudinary"
  | "supabase"
  | "vercel-blob"
  | "local-fallback";

export interface UploadedAsset {
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  provider: StorageProvider;
}

export interface StorageConfigurationStatus {
  cloudConfigured: boolean;
  provider: StorageProvider;
  isVercelProduction: boolean;
  isProduction: boolean;
}

export function getStorageConfigurationStatus(): StorageConfigurationStatus {
  const hasCloudinary = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
  const hasSupabase = Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
  const hasVercelBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());

  const provider: StorageProvider = hasCloudinary
    ? "cloudinary"
    : hasSupabase
    ? "supabase"
    : hasVercelBlob
    ? "vercel-blob"
    : "local-fallback";

  return {
    cloudConfigured: hasCloudinary || hasSupabase || hasVercelBlob,
    provider,
    isVercelProduction: Boolean(process.env.VERCEL),
    isProduction: process.env.NODE_ENV === "production",
  };
}

function sanitizeFileName(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "-");
  return base.slice(-80) || "upload";
}

export async function storeUploadedFile(
  file: File,
  options?: { imagesOnly?: boolean }
): Promise<UploadedAsset> {
  const allowedSet = options?.imagesOnly
    ? ALLOWED_IMAGE_MIME_TYPES
    : ALLOWED_ALL_MIME_TYPES;

  if (!allowedSet.has(file.type)) {
    throw new Error(
      options?.imagesOnly
        ? "Unsupported image format. Only JPG, PNG, and WEBP images are allowed."
        : "Unsupported file type. Only PDF, JPG, PNG, and WebP files are allowed."
    );
  }
  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("File size must be between 1 byte and 10 MB.");
  }

  const safeName = sanitizeFileName(file.name);
  const buffer = Buffer.from(await file.arrayBuffer());

  // 1. Cloudinary option
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const cloudKey = process.env.CLOUDINARY_API_KEY?.trim();
  const cloudSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloudName && cloudKey && cloudSecret) {
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "surbhi-constructions";
    const signatureRaw = `folder=${folder}&timestamp=${timestamp}${cloudSecret}`;
    const signature = createHash("sha1").update(signatureRaw).digest("hex");

    const formData = new FormData();
    formData.append(
      "file",
      new Blob([buffer], { type: file.type }),
      safeName
    );
    formData.append("api_key", cloudKey);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", folder);
    formData.append("signature", signature);

    const resourceType = file.type === "application/pdf" ? "raw" : "image";
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      { method: "POST", body: formData }
    );
    if (!res.ok) {
      throw new Error("Cloudinary upload failed.");
    }
    const json = (await res.json()) as { secure_url?: string };
    if (!json.secure_url) {
      throw new Error("Cloudinary did not return a secure URL.");
    }
    return {
      url: json.secure_url,
      fileName: safeName,
      mimeType: file.type,
      sizeBytes: file.size,
      provider: "cloudinary",
    };
  }

  // 2. Supabase Storage option
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "surbhi-uploads";

  if (supabaseUrl && supabaseKey) {
    const objectPath = `uploads/${Date.now()}-${safeName}`;
    const res = await fetch(
      `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/${bucket}/${objectPath}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${supabaseKey}`,
          apikey: supabaseKey,
          "Content-Type": file.type,
        },
        body: buffer,
      }
    );
    if (!res.ok) {
      throw new Error("Supabase Storage upload failed.");
    }
    const publicUrl = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${objectPath}`;
    return {
      url: publicUrl,
      fileName: safeName,
      mimeType: file.type,
      sizeBytes: file.size,
      provider: "supabase",
    };
  }

  // 3. Vercel Blob option
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (blobToken) {
    const pathname = `surbhi-uploads/${Date.now()}-${safeName}`;
    const res = await fetch(
      `https://blob.vercel-storage.com/${encodeURIComponent(pathname)}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${blobToken}`,
          "x-api-version": "7",
          "x-content-type": file.type,
          "x-add-random-suffix": "1",
          "Content-Type": file.type,
        },
        body: buffer,
      }
    );
    if (!res.ok) {
      throw new Error("Vercel Blob upload failed.");
    }
    const json = (await res.json()) as { url?: string };
    if (!json.url) {
      throw new Error("Vercel Blob did not return a public URL.");
    }
    return {
      url: json.url,
      fileName: safeName,
      mimeType: file.type,
      sizeBytes: file.size,
      provider: "vercel-blob",
    };
  }

  // 4. Read-only Vercel production guard vs Local public/uploads/ fallback
  if (process.env.VERCEL) {
    if (options?.imagesOnly) {
      throw new Error(
        "Persistent cloud image storage is not configured on Vercel. Add Cloudinary, Supabase Storage, or BLOB_READ_WRITE_TOKEN env variables, or paste a direct image URL."
      );
    }
    return {
      url: `/api/upload?mock=${encodeURIComponent(safeName)}`,
      fileName: safeName,
      mimeType: file.type,
      sizeBytes: file.size,
      provider: "local-fallback",
    };
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  const storedName = `${Date.now()}-${safeName}`;
  await writeFile(path.join(uploadsDir, storedName), buffer);

  return {
    url: `/uploads/${storedName}`,
    fileName: safeName,
    mimeType: file.type,
    sizeBytes: file.size,
    provider: "local-fallback",
  };
}
