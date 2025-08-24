import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { z } from "zod";

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const progressSchema = z.object({
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED"]),
  progressPercentage: z.number().min(0).max(100),
});

// ========================================
// POST - Mettre à jour la progression d'une leçon
// ========================================

export async function POST(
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
    const data = await request.json();
    const validatedData = progressSchema.parse(data);

    // Récupérer la leçon avec informations du cours
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        module: {
          select: {
            id: true,
            courseId: true,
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

    // Vérifier l'inscription
    if (lesson.module.course.enrollments.length === 0) {
      return NextResponse.json(
        { error: "Vous n'êtes pas inscrit à ce cours" },
        { status: 403 }
      );
    }

    // Créer ou mettre à jour la progression
    const progress = await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: authResult.userId,
          lessonId: lessonId
        }
      },
      update: {
        isCompleted: validatedData.status === "COMPLETED",
        completedAt: validatedData.status === "COMPLETED" ? new Date() : null,
        updatedAt: new Date()
      },
      create: {
        userId: authResult.userId,
        lessonId: lessonId,
        isCompleted: validatedData.status === "COMPLETED",
        completedAt: validatedData.status === "COMPLETED" ? new Date() : null
      }
    });

    return NextResponse.json({
      courseId: lesson.module.courseId,
      moduleId: lesson.module.id,
      lessonId: lessonId,
      status: progress.isCompleted ? "COMPLETED" : "IN_PROGRESS",
      progressPercentage: progress.isCompleted ? 100 : 0,
      completedAt: progress.completedAt
    });
  } catch (error: any) {
    console.error("Erreur mise à jour progression:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Données invalides", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Erreur lors de la mise à jour de la progression" },
      { status: 500 }
    );
  }
}