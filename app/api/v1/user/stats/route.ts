import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// GET - Fetch les statistiques d'apprentissage de l'utilisateur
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

    const userId = authResult.userId;

    // Count les cours inscrits
    const totalCoursesEnrolled = await prisma.enrollment.count({
      where: { userId }
    });

    // Fetch tous les cours inscrits pour calculer les statistiques
    const enrolledCourses = await prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            modules: {
              include: {
                lessons: {
                  select: {
                    id: true,
                    duration: true
                  }
                }
              }
            }
          }
        }
      }
    });

    let coursesCompleted = 0;
    let coursesInProgress = 0;
    let totalMinutesLearned = 0;

    // Pour chaque cours inscrit, calculer les statistiques
    for (const enrollment of enrolledCourses) {
      const course = enrollment.course;
      
      // Count le total de lessons dans ce cours
      const totalLessons = course.modules.reduce(
        (total, module) => total + module.lessons.length, 
        0
      );

      if (totalLessons === 0) continue;

      // Count les lessons completed dans ce cours
      const completedLessons = await prisma.lessonProgress.count({
        where: {
          userId,
          isCompleted: true,
          lesson: {
            module: {
              courseId: course.id
            }
          }
        }
      });

      // Calculer la progress du cours
      const courseProgress = (completedLessons / totalLessons) * 100;

      if (courseProgress === 100) {
        coursesCompleted++;
      } else if (courseProgress > 0) {
        coursesInProgress++;
      }

      // Calculer le temps d'apprentissage (estimation basée sur les lessons completed)
      const completedLessonProgresses = await prisma.lessonProgress.findMany({
        where: {
          userId,
          isCompleted: true,
          lesson: {
            module: {
              courseId: course.id
            }
          }
        },
        include: {
          lesson: {
            select: {
              duration: true
            }
          }
        }
      });

      totalMinutesLearned += completedLessonProgresses.reduce(
        (total, progress) => total + (progress.lesson.duration || 30), // 30 min by default
        0
      );
    }

    const totalHoursLearned = Math.round(totalMinutesLearned / 60);

    // Calculer les streaks (pour l'instant, valeurs by default)
    // TODO: Implémenter le calcul réel des streaks basé sur l'activité quotidienne
    const currentStreak = 0;
    const longestStreak = 0;

    const stats = {
      totalCoursesEnrolled,
      coursesCompleted,
      coursesInProgress,
      totalHoursLearned,
      currentStreak,
      longestStreak
    };

    return NextResponse.json(stats);
  } catch (error: any) {
    console.error("Erreur récupération statistiques:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des statistiques" },
      { status: 500 }
    );
  }
}