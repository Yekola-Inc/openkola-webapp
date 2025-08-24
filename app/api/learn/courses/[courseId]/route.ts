import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// GET - Récupérer un cours pour apprentissage
// ========================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const authResult = await verifyAuth(request);
    
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const { courseId } = await params;

    // Vérifier que l'utilisateur est inscrit
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        userId: authResult.userId,
        courseId: courseId,
      }
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: "Vous n'êtes pas inscrit à ce cours" },
        { status: 403 }
      );
    }

    // Récupérer le cours avec modules et leçons
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: {
        id: true,
        title: true,
        description: true,
        modules: {
          orderBy: { order: "asc" },
          select: {
            id: true,
            title: true,
            description: true,
            order: true,
            lessons: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                title: true,
                description: true,
                type: true,
                duration: true,
                order: true,
              }
            }
          }
        }
      }
    });

    if (!course) {
      return NextResponse.json(
        { error: "Cours non trouvé" },
        { status: 404 }
      );
    }

    return NextResponse.json(course);
  } catch (error: any) {
    console.error("Erreur récupération cours:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération du cours" },
      { status: 500 }
    );
  }
}