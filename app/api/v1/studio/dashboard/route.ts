import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ========================================
// GET - Dashboard temps réel pour les créateurs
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

    // Seuls les créateurs et admins peuvent accéder au dashboard
    if (!["CREATOR", "ADMIN"].includes(authResult.role || "")) {
      return NextResponse.json(
        { error: "Permissions insuffisantes - rôle créateur requis" },
        { status: 403 }
      );
    }

    // Calculer les dates pour les comparaisons
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const thisWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const courseFilter = { creatorId: authResult.userId };

    // Exécuter toutes les requêtes en parallèle pour de meilleures performances
    const [
      // Métriques principales
      totalCourses,
      publishedCourses,
      draftCourses,
      totalEnrollments,
      totalStudents,
      totalRevenue, // Placeholder pour futur système de paiement
      
      // Métriques temporelles
      enrollmentsToday,
      enrollmentsYesterday,
      enrollmentsThisWeek,
      enrollmentsThisMonth,
      
      // Cours actifs
      activeCourses,
      
      // Dernières activités
      recentEnrollments,
      recentReviews,
      recentComments,
      
      // Notifications en attente
      pendingNotifications,
      
      // Médias récents
      recentMediaUploads,
      
      // Progression globale
      averageCompletion,
      
    ] = await Promise.all([
      // Cours totaux
      prisma.course.count({ where: courseFilter }),
      
      // Cours publiés
      prisma.course.count({ 
        where: { ...courseFilter, status: 'PUBLISHED' } 
      }),
      
      // Cours en brouillon
      prisma.course.count({ 
        where: { ...courseFilter, status: 'DRAFT' } 
      }),
      
      // Inscriptions totales
      prisma.enrollment.count({
        where: { course: courseFilter }
      }),
      
      // Étudiants uniques
      prisma.enrollment.groupBy({
        by: ['userId'],
        where: { course: courseFilter },
        _count: { userId: true },
      }).then(result => result.length),
      
      // Revenue (placeholder)
      Promise.resolve(0),
      
      // Inscriptions aujourd'hui
      prisma.enrollment.count({
        where: {
          course: courseFilter,
          createdAt: { gte: today }
        }
      }),
      
      // Inscriptions hier
      prisma.enrollment.count({
        where: {
          course: courseFilter,
          createdAt: { 
            gte: yesterday,
            lt: today
          }
        }
      }),
      
      // Inscriptions cette semaine
      prisma.enrollment.count({
        where: {
          course: courseFilter,
          createdAt: { gte: thisWeek }
        }
      }),
      
      // Inscriptions ce mois
      prisma.enrollment.count({
        where: {
          course: courseFilter,
          createdAt: { gte: thisMonth }
        }
      }),
      
      // Cours avec activité récente
      prisma.course.findMany({
        where: {
          ...courseFilter,
          status: 'PUBLISHED',
          enrollments: {
            some: {
              updatedAt: { gte: thisWeek }
            }
          }
        },
        select: {
          id: true,
          title: true,
          enrollmentsCount: true,
          rating: true,
          updatedAt: true,
        },
        orderBy: { updatedAt: 'desc' },
        take: 5,
      }),
      
      // Inscriptions récentes
      prisma.enrollment.findMany({
        where: { course: courseFilter },
        select: {
          id: true,
          createdAt: true,
          progress: true,
          user: {
            select: { 
              id: true, 
              firstName: true, 
              lastName: true,
              country: true 
            }
          },
          course: {
            select: { id: true, title: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      
      // Reviews récentes
      prisma.review.findMany({
        where: { course: courseFilter },
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          user: {
            select: { 
              id: true, 
              firstName: true, 
              lastName: true 
            }
          },
          course: {
            select: { id: true, title: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      
      // Commentaires récents
      prisma.comment.findMany({
        where: { course: courseFilter },
        select: {
          id: true,
          content: true,
          createdAt: true,
          user: {
            select: { 
              id: true, 
              firstName: true, 
              lastName: true 
            }
          },
          course: {
            select: { id: true, title: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      
      // Notifications en attente
      prisma.notification.count({
        where: {
          userId: authResult.userId,
          isRead: false,
        }
      }),
      
      // Médias uploadés récemment
      prisma.mediaFile.findMany({
        where: {
          uploadedById: authResult.userId,
          createdAt: { gte: thisWeek },
          isActive: true,
        },
        select: {
          id: true,
          originalName: true,
          category: true,
          size: true,
          createdAt: true,
          course: {
            select: { id: true, title: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      
      // Progression moyenne
      prisma.enrollment.aggregate({
        where: { course: courseFilter },
        _avg: { progress: true },
      }),
    ]);

    // Calculs des variations
    const enrollmentGrowth = enrollmentsYesterday > 0 
      ? ((enrollmentsToday - enrollmentsYesterday) / enrollmentsYesterday) * 100
      : enrollmentsToday > 0 ? 100 : 0;

    // Métriques calculées
    const completionRate = averageCompletion._avg.progress || 0;
    const averageRating = recentReviews.length > 0 
      ? recentReviews.reduce((sum, review) => sum + review.rating, 0) / recentReviews.length
      : 0;

    return NextResponse.json({
      success: true,
      data: {
        // Vue d'ensemble
        overview: {
          totalCourses,
          publishedCourses,
          draftCourses,
          totalEnrollments,
          totalStudents,
          totalRevenue,
          completionRate: Math.round(completionRate),
          averageRating: Math.round(averageRating * 10) / 10,
        },
        
        // Métriques de croissance
        growth: {
          enrollmentsToday,
          enrollmentsYesterday,
          enrollmentsThisWeek,
          enrollmentsThisMonth,
          enrollmentGrowth: Math.round(enrollmentGrowth * 10) / 10,
        },
        
        // Activité récente
        activity: {
          recentEnrollments: recentEnrollments.slice(0, 5),
          recentReviews,
          recentComments,
          recentMediaUploads: recentMediaUploads.slice(0, 5),
        },
        
        // Cours actifs
        activeCourses,
        
        // Alertes et notifications
        alerts: {
          pendingNotifications,
          lowRatedCourses: recentReviews.filter(r => r.rating <= 2).length,
          draftCoursesCount: draftCourses,
        },
        
        // Actions rapides suggérées
        suggestions: [
          draftCourses > 0 && "Vous avez des cours en brouillon à publier",
          enrollmentsToday === 0 && "Aucune nouvelle inscription aujourd'hui",
          recentReviews.some(r => r.rating <= 2) && "Des cours ont reçu des notes faibles",
          pendingNotifications > 5 && "Vous avez beaucoup de notifications non lues",
        ].filter(Boolean),
        
        // Timestamp de génération
        generatedAt: now,
      },
    });

  } catch (error: any) {
    console.error("Erreur dashboard:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération du dashboard" },
      { status: 500 }
    );
  }
}