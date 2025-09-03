import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// GET - Fetch les détails d'un cours public
// ========================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const authResult = await verifyAuth(request);
    const { courseId } = await params;

    // Fetch le cours avec toutes les informations
    const course = await prisma.course.findUnique({
      where: { 
        id: courseId,
        status: "PUBLISHED",
        isPublic: true
      },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
            bio: true,
          }
        },
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" },
              include: {
                mediaFiles: {
                  select: {
                    id: true,
                    originalName: true,
                    fileName: true,
                    url: true,
                    mimeType: true,
                    size: true,
                    category: true,
                  }
                },
                quiz: {
                  select: {
                    id: true,
                    title: true,
                    description: true,
                    passScore: true,
                    questions: {
                      select: {
                        id: true,
                        question: true,
                        type: true,
                        options: true,
                        correctAnswer: true,
                        explanation: true
                      }
                    }
                  }
                }
              }
            }
          }
        },
        _count: {
          select: {
            enrollments: true,
            reviews: true,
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

    // Check si l'utilisateur est inscrit
    let isEnrolled = false;
    if (authResult.success && authResult.userId) {
      const enrollment = await prisma.enrollment.findFirst({
        where: {
          userId: authResult.userId,
          courseId: courseId
        }
      });
      isEnrolled = !!enrollment;
    }

    // Calculer la note moyenne
    const reviews = await prisma.review.aggregate({
      where: { courseId },
      _avg: { rating: true }
    });

    // Transformer les données JSON
    const transformedCourse = {
      ...course,
      tags: course.tags 
        ? (typeof course.tags === 'string' ? JSON.parse(course.tags) : course.tags)
        : [],
      previewLessons: course.previewLessons
        ? (typeof course.previewLessons === 'string' ? JSON.parse(course.previewLessons) : course.previewLessons)
        : [],
      isEnrolled,
      rating: reviews._avg.rating || 0
    };

    return NextResponse.json(transformedCourse);
  } catch (error: any) {
    console.error("Erreur récupération cours:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération du cours" },
      { status: 500 }
    );
  }
}