import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// GET - Fetch les cours inscrits par l'utilisateur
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

    // Fetch tous les cours inscrits avec progress
    const enrollments = await prisma.enrollment.findMany({
      where: {
        userId: authResult.userId
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            description: true,
            coverImage: true,
            thumbnail: true,
            level: true,
            languageTaught: true,
            creator: {
              select: {
                firstName: true,
                lastName: true
              }
            },
            modules: {
              select: {
                lessons: {
                  select: {
                    id: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    // Pour chaque cours, calculer la progress
    const coursesWithProgress = await Promise.all(
      enrollments.map(async (enrollment) => {
        const course = enrollment.course;
        
        // Count le total de lessons
        const totalLessons = course.modules.reduce(
          (total, module) => total + module.lessons.length, 
          0
        );

        // Count les lessons completed
        const completedLessons = await prisma.lessonProgress.count({
          where: {
            userId: authResult.userId,
            isCompleted: true,
            lesson: {
              module: {
                courseId: course.id
              }
            }
          }
        });

        // Calculer le pourcentage
        const percentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

        // Fetch la dernière activité
        const lastProgress = await prisma.lessonProgress.findFirst({
          where: {
            userId: authResult.userId,
            lesson: {
              module: {
                courseId: course.id
              }
            }
          },
          orderBy: {
            updatedAt: "desc"
          }
        });

        return {
          id: course.id,
          title: course.title,
          description: course.description,
          coverImage: course.coverImage,
          thumbnail: course.thumbnail,
          level: course.level,
          languageTaught: course.languageTaught,
          creator: course.creator,
          enrollmentDate: enrollment.createdAt.toISOString(),
          progress: {
            completedLessons,
            totalLessons,
            percentage,
            lastAccessed: lastProgress?.updatedAt.toISOString()
          }
        };
      })
    );

    return NextResponse.json({
      success: true,
      courses: coursesWithProgress
    });
  } catch (error: any) {
    console.error("Erreur récupération cours inscrits:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des cours inscrits" },
      { status: 500 }
    );
  }
}