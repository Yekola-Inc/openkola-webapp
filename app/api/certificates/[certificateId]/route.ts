import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";

// ========================================
// GET - Récupérer un certificat par son ID (accès public pour partage)
// ========================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ certificateId: string }> }
) {
  try {
    const { certificateId } = await params;

    // Récupérer le certificat par ID
    const certificate = await prisma.certificate.findUnique({
      where: { id: certificateId },
      include: {
        course: {
          select: {
            title: true,
            creator: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        },
        user: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    });

    if (!certificate) {
      return NextResponse.json(
        { error: "Certificat non trouvé" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      certificate: {
        id: certificate.id,
        certificateNumber: certificate.certificateNumber,
        issuedAt: certificate.issuedAt,
        completedAt: certificate.completedAt,
        finalScore: certificate.finalScore,
        course: {
          title: certificate.course.title,
          instructor: `${certificate.course.creator.firstName || ''} ${certificate.course.creator.lastName || ''}`.trim()
        },
        student: {
          name: `${certificate.user.firstName || ''} ${certificate.user.lastName || ''}`.trim()
        }
      }
    });
  } catch (error: any) {
    console.error("Erreur récupération certificat:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération du certificat" },
      { status: 500 }
    );
  }
}