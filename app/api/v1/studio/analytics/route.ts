import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ========================================
// GET - Statistiques détaillées pour les créateurs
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

    // Seuls les créateurs et admins peuvent accéder aux analytics
    if (!["CREATOR", "ADMIN"].includes(authResult.role || "")) {
      return NextResponse.json(
        { error: "Permissions insuffisantes - rôle créateur requis" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");
    const period = searchParams.get("period") || "30d"; // 7d, 30d, 90d, 1y

    // Calculer la date de début selon la période
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case "7d":
        startDate.setDate(endDate.getDate() - 7);
        break;
      case "30d":
        startDate.setDate(endDate.getDate() - 30);
        break;
      case "90d":
        startDate.setDate(endDate.getDate() - 90);
        break;
      case "1y":
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }

    let courseFilter: any = { creatorId: authResult.userId };
    if (courseId) {
      courseFilter.id = courseId;
    }

    // 1. Statistiques des cours
    const courseStats = await prisma.course.aggregate({
      where: courseFilter,
      _count: { id: true },
      _avg: { rating: true },
      _sum: { 
        enrollmentsCount: true,
        totalRatings: true,
      },
    });

    // 2. Inscriptions récentes
    const recentEnrollments = await prisma.enrollment.findMany({
      where: {
        course: courseFilter,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        id: true,
        createdAt: true,
        progress: true,
        user: {
          select: { id: true, firstName: true, lastName: true, country: true },
        },
        course: {
          select: { id: true, title: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    // 3. Progression des utilisateurs
    const progressStats = await prisma.enrollment.groupBy({
      by: ['courseId'],
      where: {
        course: courseFilter,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      _avg: { progress: true },
      _count: { id: true },
    });

    // 4. Certificats générés
    const certificatesIssued = await prisma.certificate.count({
      where: {
        course: courseFilter,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    // 5. Reviews et notes récentes
    const recentReviews = await prisma.review.findMany({
      where: {
        course: courseFilter,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        user: {
          select: { id: true, firstName: true, lastName: true },
        },
        course: {
          select: { id: true, title: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // 6. Médias uploadés
    const mediaStats = await prisma.mediaFile.groupBy({
      by: ['category'],
      where: {
        uploadedById: authResult.userId,
        ...(courseId ? { courseId } : {}),
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        isActive: true,
      },
      _count: { id: true },
      _sum: { size: true },
    });

    // 7. Évolution des inscriptions par jour (pour les graphiques)
    const enrollmentsByDay = courseId 
      ? await prisma.$queryRaw`
          SELECT 
            DATE(created_at) as date,
            COUNT(*) as enrollments
          FROM enrollments e
          JOIN courses c ON e.course_id = c.id
          WHERE c.creator_id = ${authResult.userId}
            AND c.id = ${courseId}
            AND e.created_at >= ${startDate}
            AND e.created_at <= ${endDate}
          GROUP BY DATE(created_at)
          ORDER BY DATE(created_at)
        `
      : await prisma.$queryRaw`
          SELECT 
            DATE(created_at) as date,
            COUNT(*) as enrollments
          FROM enrollments e
          JOIN courses c ON e.course_id = c.id
          WHERE c.creator_id = ${authResult.userId}
            AND e.created_at >= ${startDate}
            AND e.created_at <= ${endDate}
          GROUP BY DATE(created_at)
          ORDER BY DATE(created_at)
        `;

    // 8. Top cours par inscriptions
    const topCourses = await prisma.course.findMany({
      where: { creatorId: authResult.userId },
      select: {
        id: true,
        title: true,
        enrollmentsCount: true,
        rating: true,
        totalRatings: true,
        status: true,
        createdAt: true,
      },
      orderBy: { enrollmentsCount: 'desc' },
      take: 5,
    });

    // 9. Engagement des utilisateurs (progress moyenne par cours)
    const engagementStats = await prisma.enrollment.groupBy({
      by: ['courseId'],
      where: {
        course: { creatorId: authResult.userId },
        updatedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      _avg: { progress: true },
      _count: { id: true },
    });

    return NextResponse.json({
      success: true,
      data: {
        // Métriques principales
        overview: {
          totalCourses: courseStats._count.id,
          totalEnrollments: courseStats._sum.enrollmentsCount || 0,
          averageRating: courseStats._avg.rating || 0,
          totalReviews: courseStats._sum.totalRatings || 0,
          certificatesIssued,
          period,
          startDate,
          endDate,
        },
        
        // Inscriptions récentes
        recentEnrollments,
        
        // Statistiques de progress
        progressStats: progressStats.map(stat => ({
          courseId: stat.courseId,
          averageProgress: stat._avg.progress,
          studentsCount: stat._count.id,
        })),
        
        // Reviews récentes
        recentReviews,
        
        // Statistiques des médias
        mediaStats: mediaStats.map(stat => ({
          category: stat.category.toLowerCase(),
          count: stat._count.id,
          totalSize: stat._sum.size || 0,
        })),
        
        // Graphiques temporels
        charts: {
          enrollmentsByDay,
        },
        
        // Top performances
        topCourses,
        
        // Engagement
        engagement: engagementStats.map(stat => ({
          courseId: stat.courseId,
          averageProgress: stat._avg.progress,
          activeStudents: stat._count.id,
        })),
      },
    });

  } catch (error: any) {
    console.error("Erreur analytics:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des analytics" },
      { status: 500 }
    );
  }
}