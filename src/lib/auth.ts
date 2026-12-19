import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminToken,
  SESSION_DURATION_SECONDS,
  verifyAdminToken,
  type AdminSessionPayload,
} from "@/lib/jwt";

export {
  ADMIN_COOKIE_NAME,
  createAdminToken,
  verifyAdminToken,
  type AdminSessionPayload,
};

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function requireAdminApi(): Promise<
  | { session: AdminSessionPayload; error: null }
  | { session: null; error: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json(
        { error: "Authentication required. Please sign in as an administrator." },
        { status: 401 }
      ),
    };
  }
  return { session, error: null };
}

export function attachSessionCookie(
  response: NextResponse,
  token: string
): NextResponse {
  const expires = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
    expires,
  });
  return response;
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
