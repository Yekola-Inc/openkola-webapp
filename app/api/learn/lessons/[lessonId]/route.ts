import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// GET - Récupérer le contenu d'une leçon
// ========================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  try {
    const authResult = await verifyAuth(request);
    
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const { lessonId } = await params;

    // Récupérer la leçon avec vérification d'accès
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        module: {
          include: {
            course: {
              include: {
                enrollments: {
                  where: {
                    userId: authResult.userId
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!lesson) {
      return NextResponse.json(
        { error: "Leçon non trouvée" },
        { status: 404 }
      );
    }

    // Vérifier l'accès
    if (lesson.module.course.enrollments.length === 0) {
      return NextResponse.json(
        { error: "Accès non autorisé - vous devez être inscrit au cours" },
        { status: 403 }
      );
    }

    // Retourner la leçon sans informations sensibles
    const {
      id,
      title,
      description,
      content,
      type,
      videoUrl,
      audioUrl,
      duration,
      order
    } = lesson;

    return NextResponse.json({
      id,
      title,
      description,
      content,
      type,
      videoUrl,
      audioUrl,
      duration,
      order
    });
  } catch (error: any) {
    console.error("Erreur récupération leçon:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération de la leçon" },
      { status: 500 }
    );
  }
}