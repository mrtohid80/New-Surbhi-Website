import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  createAdminToken,
  verifyPassword,
} from "@/lib/auth";
import { findDevAdminByIdentifier } from "@/lib/data-service";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { adminLoginSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`admin-login:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait 15 minutes." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await request.json();
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    const identifier = (
      parsed.data.username ??
      parsed.data.email ??
      ""
    ).trim();
    const password = parsed.data.password;

    if (isDatabaseConfigured()) {
      try {
        const user = await prisma.adminUser.findFirst({
          where: {
            OR: [
              { username: { equals: identifier, mode: "insensitive" } },
              { email: { equals: identifier, mode: "insensitive" } },
            ],
          },
        });
        if (!user || !(await verifyPassword(password, user.passwordHash))) {
          return NextResponse.json(
            { error: "Invalid username or password." },
            { status: 401 }
          );
        }
        const token = await createAdminToken({
          sub: user.id,
          username: user.username,
          email: user.email ?? "",
          name: user.name,
          role: user.role,
        });
        const response = NextResponse.json({
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            name: user.name,
            role: user.role,
          },
        });
        return attachSessionCookie(response, token);
      } catch (err) {
        if (process.env.NODE_ENV === "production") {
          console.error("[POST /api/auth/login]", err);
          return NextResponse.json(
            { error: "Authentication service error." },
            { status: 500 }
          );
        }
        console.warn("[Auth] Falling back to dev credentials check:", err);
      }
    }

    // Non-production fallback ONLY when DATABASE_URL is absent or unreachable locally
    if (process.env.NODE_ENV !== "production") {
      const devUser = await findDevAdminByIdentifier(identifier);
      if (devUser && (await verifyPassword(password, devUser.passwordHash))) {
        const token = await createAdminToken({
          sub: devUser.id,
          username: devUser.username,
          email: devUser.email ?? "",
          name: devUser.name,
          role: devUser.role,
        });
        const response = NextResponse.json({
          user: {
            id: devUser.id,
            username: devUser.username,
            email: devUser.email,
            name: devUser.name,
            role: devUser.role,
          },
        });
        return attachSessionCookie(response, token);
      }

      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: "Database connection is not configured." },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid login payload." },
      { status: 400 }
    );
  }
}
