import { NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  let dbConnected = false;

  if (dbConfigured) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbConnected = true;
    } catch {
      dbConnected = false;
    }
  }

  return NextResponse.json({
    status: "ok",
    service: "Surbhi Constructions Pvt. Ltd. API",
    database: {
      configured: dbConfigured,
      connected: dbConnected,
      mode: dbConnected ? "postgresql" : "local-fallback",
    },
    timestamp: new Date().toISOString(),
  });
}
