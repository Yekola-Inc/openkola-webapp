import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Vérifier la connexion à la base de données
    const { prisma } = await import("@/lib/prisma/client");
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      service: "OpenKola Platform",
      version: process.env.npm_package_version || "1.0.0",
      environment: process.env.NODE_ENV || "development",
      database: "connected",
      uptime: process.uptime(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        service: "OpenKola Platform",
        error: "Database connection failed",
      },
      { status: 503 }
    );
  }
}