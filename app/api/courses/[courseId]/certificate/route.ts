import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { NotificationService } from "@/lib/services/notification.service";

// ========================================
// GET - Récupérer le certificat d'un cours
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

    // Vérifier que le certificat existe
    const certificate = await prisma.certificate.findUnique({
      where: {
        userId_courseId: {
          userId: authResult.userId,
          courseId: courseId
        }
      },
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

// ========================================
// POST - Générer un certificat pour un cours terminé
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
    const userId = authResult.userId;

    // Vérifier que le cours existe et est publié
    const course = await prisma.course.findUnique({
      where: { 
        id: courseId,
        status: "PUBLISHED",
        isPublic: true
      },
      include: {
        modules: {
          include: {
            lessons: {
              select: {
                id: true
              }
            }
          }
        }
      }
    });

    if (!course) {
      return NextResponse.json(
        { error: "Cours non trouvé ou non disponible" },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est inscrit
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        userId: userId,
        courseId: courseId
      }
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: "Vous devez être inscrit au cours" },
        { status: 403 }
      );
    }

    // Vérifier que l'utilisateur a terminé toutes les leçons
    const totalLessons = course.modules.reduce(
      (total, module) => total + module.lessons.length, 
      0
    );

    if (totalLessons === 0) {
      return NextResponse.json(
        { error: "Ce cours ne contient aucune leçon" },
        { status: 400 }
      );
    }

    const completedLessons = await prisma.lessonProgress.count({
      where: {
        userId: userId,
        isCompleted: true,
        lesson: {
          module: {
            courseId: courseId
          }
        }
      }
    });

    if (completedLessons < totalLessons) {
      return NextResponse.json(
        { 
          error: "Vous devez terminer toutes les leçons avant de générer le certificat",
          progress: {
            completed: completedLessons,
            total: totalLessons,
            percentage: Math.round((completedLessons / totalLessons) * 100)
          }
        },
        { status: 400 }
      );
    }

    // Vérifier si le certificat existe déjà
    const existingCertificate = await prisma.certificate.findUnique({
      where: {
        userId_courseId: {
          userId: userId,
          courseId: courseId
        }
      }
    });

    if (existingCertificate) {
      return NextResponse.json(
        { error: "Certificat déjà généré pour ce cours" },
        { status: 400 }
      );
    }

    // Calculer le score final moyen des quiz
    const quizScores = await prisma.lessonProgress.findMany({
      where: {
        userId: userId,
        isCompleted: true,
        lastQuizScore: { not: null },
        lesson: {
          module: {
            courseId: courseId
          }
        }
      },
      select: {
        lastQuizScore: true
      }
    });

    const finalScore = quizScores.length > 0 
      ? quizScores.reduce((sum, score) => sum + (score.lastQuizScore || 0), 0) / quizScores.length
      : null;

    // Générer un numéro de certificat unique
    const certificateNumber = `OPENKOLA-${Date.now()}-${userId.slice(-6).toUpperCase()}`;

    // Créer le certificat
    const certificate = await prisma.certificate.create({
      data: {
        userId: userId,
        courseId: courseId,
        certificateNumber: certificateNumber,
        completedAt: enrollment.completedAt || new Date(),
        finalScore: finalScore
      },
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

    // Mettre à jour la completion du cours si pas déjà fait
    if (!enrollment.completedAt) {
      await prisma.enrollment.update({
        where: {
          id: enrollment.id
        },
        data: {
          completedAt: new Date(),
          progress: 100
        }
      });

      // Notifier la completion du cours
      await NotificationService.notifyCourseCompletion(
        userId,
        course.title,
        courseId
      );
    }

    // Notifier l'obtention du certificat
    await NotificationService.notifyCertificateEarned(
      userId,
      course.title,
      certificate.id
    );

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
    console.error("Erreur génération certificat:", error);
    return NextResponse.json(
      { error: "Erreur lors de la génération du certificat" },
      { status: 500 }
    );
  }
}