import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { prisma } from "@/lib/prisma/client";
import { z } from "zod";

// ========================================
// SCHÉMAS DE VALIDATION
// ========================================

const updateProgressSchema = z.object({
  lessonId: z.string().cuid("ID de leçon invalide"),
  isCompleted: z.boolean().optional(),
});

// ========================================
// GET - Récupérer la progression d'un cours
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

    // Vérifier l'inscription au cours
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

    // Récupérer la progression
    const progress = await prisma.lessonProgress.findMany({
      where: {
        userId: authResult.userId,
        lesson: {
          module: {
            courseId: courseId
          }
        }
      },
      select: {
        lessonId: true,
        isCompleted: true,
        completedAt: true,
      }
    });

    return NextResponse.json({
      success: true,
      progress
    });
  } catch (error) {
    console.error("Erreur récupération progression:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération de la progression" },
      { status: 500 }
    );
  }
}

// ========================================
// POST - Mettre à jour la progression d'une leçon
// ========================================

export async function POST(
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
    const body = await request.json();
    const validatedData = updateProgressSchema.parse(body);

    // Vérifier l'inscription au cours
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

    // Vérifier que la leçon appartient au cours
    const lesson = await prisma.lesson.findFirst({
      where: {
        id: validatedData.lessonId,
        module: {
          courseId: courseId
        }
      }
    });

    if (!lesson) {
      return NextResponse.json(
        { error: "Leçon non trouvée" },
        { status: 404 }
      );
    }

    // Créer ou mettre à jour la progression
    const progressData = await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: authResult.userId,
          lessonId: validatedData.lessonId,
        }
      },
      create: {
        userId: authResult.userId,
        lessonId: validatedData.lessonId,
        isCompleted: validatedData.isCompleted ?? false,
        completedAt: validatedData.isCompleted ? new Date() : null,
      },
      update: {
        ...(validatedData.isCompleted !== undefined && { 
          isCompleted: validatedData.isCompleted,
          completedAt: validatedData.isCompleted ? new Date() : null
        }),
      }
    });

    // Si la leçon est marquée comme terminée, vérifier si le cours est terminé
    if (validatedData.isCompleted) {
      const allLessons = await prisma.lesson.count({
        where: {
          module: {
            courseId: courseId
          }
        }
      });

      const completedLessons = await prisma.lessonProgress.count({
        where: {
          userId: authResult.userId,
          isCompleted: true,
          lesson: {
            module: {
              courseId: courseId
            }
          }
        }
      });

      // Mettre à jour le statut de l'inscription si toutes les leçons sont terminées
      if (completedLessons >= allLessons) {
        await prisma.enrollment.update({
          where: {
            id: enrollment.id
          },
          data: {
            completedAt: new Date()
          }
        });
      }
    }

    return NextResponse.json({
      success: true,
      progress: progressData
    });
  } catch (error) {
    console.error("Erreur mise à jour progression:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: "Données invalides",
          details: error.issues 
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Erreur lors de la mise à jour de la progression" },
      { status: 500 }
    );
  }
}