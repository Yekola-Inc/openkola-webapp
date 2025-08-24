import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { RecommendationService } from "@/lib/services/recommendation.service";

// ========================================
// GET - Obtenir des recommandations personnalisées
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

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "6");
    const type = searchParams.get("type") || "personalized";

    let recommendations;

    switch (type) {
      case "personalized":
        recommendations = await RecommendationService.getRecommendationsForUser(
          authResult.userId,
          limit
        );
        break;

      case "similar":
        const courseId = searchParams.get("courseId");
        if (!courseId) {
          return NextResponse.json(
            { error: "courseId requis pour les recommandations similaires" },
            { status: 400 }
          );
        }
        recommendations = await RecommendationService.getSimilarCourses(
          courseId,
          limit
        );
        break;

      default:
        return NextResponse.json(
          { error: "Type de recommandation invalide" },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      recommendations,
      type,
      userId: authResult.userId
    });

  } catch (error: any) {
    console.error("Erreur API recommandations:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des recommandations" },
      { status: 500 }
    );
  }
}