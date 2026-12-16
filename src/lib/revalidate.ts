import { revalidatePath } from "next/cache";

/**
 * Revalidates all public routes and the admin dashboard so changes
 * (gallery photos, engineers, live tracking, admin accounts) reflect immediately
 * without requiring code edits or redeployments.
 */
export function revalidatePublicSite(slug?: string | null) {
  try {
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/track");
    revalidatePath("/admin");
    if (slug) {
      revalidatePath(`/projects/${slug}`);
    }
  } catch (err) {
    console.warn("[Revalidate] Non-fatal revalidation warning:", err);
  }
}
