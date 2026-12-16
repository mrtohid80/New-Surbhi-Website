import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { createProjectRecord, listProjects } from "@/lib/data-service";
import { revalidatePublicSite } from "@/lib/revalidate";
import { createProjectSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const projects = await listProjects({ includePrivate: true });
  return NextResponse.json({ projects });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid project details.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const project = await createProjectRecord(parsed.data);
    revalidatePublicSite(project.slug);
    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/projects]", err);
    return NextResponse.json(
      {
        error:
          "Unable to create project. Ensure slug and projectCode are unique.",
      },
      { status: 400 }
    );
  }
}
