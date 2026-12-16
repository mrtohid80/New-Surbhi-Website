import type { EngineerDTO } from "@/lib/data-service";

export function formatAssignedEngineers(
  engineers: Pick<EngineerDTO, "name">[] | undefined,
  fallbackConsultants: string
): string {
  if (engineers && engineers.length > 0) {
    return engineers.map((e) => e.name).join(", ");
  }
  return fallbackConsultants || "Surbhi Engineering Team";
}

export function isUnoptimizedImageUrl(src: string): boolean {
  if (!src) return false;
  if (src.startsWith("/uploads/") || src.startsWith("data:")) return true;
  if (/^https?:\/\//i.test(src)) {
    return (
      !src.includes("res.cloudinary.com") &&
      !src.includes("supabase.co") &&
      !src.includes("blob.vercel-storage.com")
    );
  }
  return false;
}
