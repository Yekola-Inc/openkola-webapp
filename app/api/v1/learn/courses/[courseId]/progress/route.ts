import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// GET - Fetch la progress de l'utilisateur pour un cours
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

    // Fetch la progress currentle
    const progress = await prisma.lessonProgress.findFirst({
      where: {
        userId: authResult.userId,
        lesson: {
          module: {
            courseId: courseId
          }
        }
      },
      orderBy: {
        updatedAt: "desc"
      },
      include: {
        lesson: {
          select: {
            id: true,
            moduleId: true
          }
        }
      }
    });

    if (!progress) {
      return NextResponse.json(
        { error: "Aucune progress trouvée" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      courseId: courseId,
      moduleId: progress.lesson.moduleId,
      lessonId: progress.lesson.id,
      status: progress.isCompleted ? "COMPLETED" : "IN_PROGRESS",
      progressPercentage: progress.isCompleted ? 100 : 0,
      completedAt: progress.completedAt
    });
  } catch (error: any) {
    console.error("Erreur récupération progress:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération de la progress" },
      { status: 500 }
    );
  }
}