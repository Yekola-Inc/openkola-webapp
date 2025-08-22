import { NextResponse } from "next/server";
import { catalogService } from "@/modules/catalog/catalog.service";

// ========================================
// ROUTE DES COURS POPULAIRES
// ========================================

export async function GET() {
  try {
    // Récupérer les cours populaires
    const courses = await catalogService.getPopularCourses(6);

    // Retourner la réponse
    return NextResponse.json({
      success: true,
      data: courses,
    });
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des cours populaires:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Erreur interne du serveur",
      },
      { status: 500 }
    );
  }
}
