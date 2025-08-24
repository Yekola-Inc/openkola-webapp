import { NextRequest, NextResponse } from "next/server";
import { catalogService } from "@/modules/catalog/catalog.service";
import { SearchFilters } from "@/shared/types";
import { z } from "zod";

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const searchSchema = z.object({
  query: z.string().optional(),
  type: z.enum(["LANGUAGE", "CULTURE", "OTHER"]).optional(),
  language: z.string().optional(),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
  region: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isFree: z.boolean().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  maxDuration: z.coerce.number().optional(), // en heures
  instructor: z.string().optional(),
  hasQuiz: z.boolean().optional(),
  hasCertificate: z.boolean().optional(),
  sortBy: z.enum(["recent", "rating", "popular", "price_asc", "price_desc", "duration"]).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(12),
});

// ========================================
// ROUTE DE RECHERCHE
// ========================================

export async function GET(request: NextRequest) {
  try {
    // Récupérer les paramètres de requête
    const { searchParams } = new URL(request.url);

    // Parser et valider les paramètres
    const params = Object.fromEntries(searchParams.entries());
    const validatedParams = searchSchema.parse(params);

    // Appeler le service de catalogue
    const result = await catalogService.searchCourses(
      validatedParams as SearchFilters,
    );

    // Retourner la réponse
    return NextResponse.json(result);
  } catch (error) {

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Paramètres de recherche invalides",
          details: error.issues.map((e) => ({
            field: e.path.join("."),
            message: e.message,
          })),
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Erreur interne du serveur",
      },
      { status: 500 },
    );
  }
}
