import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { z } from "zod";

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(10, "Le commentaire doit faire au moins 10 caractères").max(1000, "Le commentaire ne peut pas dépasser 1000 caractères"),
});

// ========================================
// GET - Récupérer les avis d'un cours
// ========================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Vérifier que le cours existe et est publié
    const course = await prisma.course.findUnique({
      where: { 
        id: courseId,
        status: "PUBLISHED",
        isPublic: true
      }
    });

    if (!course) {
      return NextResponse.json(
        { error: "Cours non trouvé" },
        { status: 404 }
      );
    }

    // Récupérer les avis avec pagination
    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { courseId },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true
            }
          }
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit
      }),
      prisma.review.count({
        where: { courseId }
      })
    ]);

    // Calculer les statistiques des ratings
    const ratingStats = await prisma.review.groupBy({
      by: ['rating'],
      where: { courseId },
      _count: { rating: true }
    });

    const ratingCounts = Array.from({ length: 5 }, (_, i) => {
      const rating = i + 1;
      const stat = ratingStats.find(s => s.rating === rating);
      return {
        rating,
        count: stat?._count.rating || 0
      };
    }).reverse();

    const averageRating = reviews.length > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

    return NextResponse.json({
      success: true,
      reviews: reviews.map(review => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
        user: {
          name: `${review.user.firstName || ''} ${review.user.lastName || ''}`.trim() || 'Utilisateur anonyme',
          avatar: review.user.avatar
        }
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      stats: {
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews: total,
        ratingCounts
      }
    });
  } catch (error: any) {
    console.error("Erreur récupération avis:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des avis" },
      { status: 500 }
    );
  }
}

// ========================================
// POST - Ajouter un avis pour un cours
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
    const data = await request.json();
    const validatedData = reviewSchema.parse(data);

    // Vérifier que le cours existe et est publié
    const course = await prisma.course.findUnique({
      where: { 
        id: courseId,
        status: "PUBLISHED",
        isPublic: true
      }
    });

    if (!course) {
      return NextResponse.json(
        { error: "Cours non trouvé ou non disponible" },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est inscrit au cours
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        userId: authResult.userId,
        courseId: courseId
      }
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: "Vous devez être inscrit au cours pour laisser un avis" },
        { status: 403 }
      );
    }

    // Vérifier que l'utilisateur n'a pas déjà laissé un avis
    const existingReview = await prisma.review.findFirst({
      where: {
        userId: authResult.userId,
        courseId: courseId
      }
    });

    if (existingReview) {
      return NextResponse.json(
        { error: "Vous avez déjà laissé un avis pour ce cours" },
        { status: 400 }
      );
    }

    // Créer l'avis
    const review = await prisma.review.create({
      data: {
        userId: authResult.userId,
        courseId: courseId,
        rating: validatedData.rating,
        comment: validatedData.comment,
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            avatar: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      review: {
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
        user: {
          name: `${review.user.firstName || ''} ${review.user.lastName || ''}`.trim() || 'Utilisateur anonyme',
          avatar: review.user.avatar
        }
      }
    });
  } catch (error: any) {
    console.error("Erreur création avis:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Données invalides", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Erreur lors de la création de l'avis" },
      { status: 500 }
    );
  }
}