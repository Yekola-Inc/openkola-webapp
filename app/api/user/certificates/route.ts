import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// GET - Récupérer tous les certificats de l'utilisateur
// ========================================

export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Récupérer les certificats avec pagination
    const [certificates, total] = await Promise.all([
      prisma.certificate.findMany({
        where: { userId: authResult.userId },
        include: {
          course: {
            select: {
              id: true,
              title: true,
              coverImage: true,
              type: true,
              languageTaught: true,
              level: true,
              creator: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        },
        orderBy: { issuedAt: "desc" },
        skip,
        take: limit
      }),
      prisma.certificate.count({
        where: { userId: authResult.userId }
      })
    ]);

    return NextResponse.json({
      success: true,
      certificates: certificates.map(cert => ({
        id: cert.id,
        certificateNumber: cert.certificateNumber,
        issuedAt: cert.issuedAt,
        completedAt: cert.completedAt,
        finalScore: cert.finalScore,
        course: {
          id: cert.course.id,
          title: cert.course.title,
          coverImage: cert.course.coverImage,
          type: cert.course.type,
          languageTaught: cert.course.languageTaught,
          level: cert.course.level,
          instructor: `${cert.course.creator.firstName || ''} ${cert.course.creator.lastName || ''}`.trim()
        }
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    console.error("Erreur récupération certificats:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des certificats" },
      { status: 500 }
    );
  }
}