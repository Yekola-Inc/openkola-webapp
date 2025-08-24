import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { NotificationService } from "@/lib/services/notification.service";

// ========================================
// POST - S'inscrire à un cours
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

    // Vérifier que le cours existe et est publié
    const course = await prisma.course.findUnique({
      where: { 
        id: courseId,
        status: "PUBLISHED",
        isPublic: true
      },
      select: {
        id: true,
        title: true,
        isFree: true,
      }
    });

    if (!course) {
      return NextResponse.json(
        { error: "Cours non trouvé ou non disponible" },
        { status: 404 }
      );
    }

    // Vérifier si l'utilisateur est déjà inscrit
    const existingEnrollment = await prisma.enrollment.findFirst({
      where: {
        userId: authResult.userId,
        courseId: courseId
      }
    });

    if (existingEnrollment) {
      return NextResponse.json(
        { error: "Vous êtes déjà inscrit à ce cours" },
        { status: 400 }
      );
    }

    // Créer l'inscription
    const enrollment = await prisma.enrollment.create({
      data: {
        userId: authResult.userId,
        courseId: courseId,
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            modules: {
              orderBy: { order: "asc" },
              take: 1,
              include: {
                lessons: {
                  orderBy: { order: "asc" },
                  take: 1,
                  select: {
                    id: true,
                  }
                }
              }
            }
          }
        }
      }
    });

    // Créer la progression initiale pour le premier module/leçon
    if (enrollment.course.modules.length > 0 && 
        enrollment.course.modules[0].lessons.length > 0) {
      
      const firstModule = enrollment.course.modules[0];
      const firstLesson = firstModule.lessons[0];

      await prisma.lessonProgress.create({
        data: {
          userId: authResult.userId,
          lessonId: firstLesson.id,
          isCompleted: false,
        }
      });
    }

    // Créer une notification d'inscription
    await NotificationService.notifyEnrollment(
      authResult.userId,
      course.title,
      courseId
    );

    return NextResponse.json({
      success: true,
      enrollment: {
        id: enrollment.id,
        courseId: enrollment.courseId,
        enrolledAt: enrollment.createdAt,
      }
    });
  } catch (error: any) {
    console.error("Erreur inscription:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'inscription au cours" },
      { status: 500 }
    );
  }
}

// ========================================
// DELETE - Se désinscrire d'un cours
// ========================================

export async function DELETE(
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

    // Vérifier l'inscription
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        userId: authResult.userId,
        courseId: courseId
      }
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: "Vous n'êtes pas inscrit à ce cours" },
        { status: 404 }
      );
    }

    // Supprimer l'inscription et la progression associée
    await prisma.$transaction([
      prisma.lessonProgress.deleteMany({
        where: {
          userId: authResult.userId,
          lesson: {
            module: {
              courseId: courseId
            }
          }
        }
      }),
      prisma.enrollment.delete({
        where: {
          id: enrollment.id
        }
      })
    ]);

    return NextResponse.json({
      success: true,
      message: "Désinscription réussie"
    });
  } catch (error: any) {
    console.error("Erreur désinscription:", error);
    return NextResponse.json(
      { error: "Erreur lors de la désinscription" },
      { status: 500 }
    );
  }
}