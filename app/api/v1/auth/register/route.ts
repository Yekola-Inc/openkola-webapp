import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/modules/auth/auth.service";
import { RegisterRequest } from "@/shared/types";
import { z } from "zod";

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const registerSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  timezone: z.string().optional(),
  languagesKnown: z.array(z.string()).optional(),
  languagesLearning: z.array(z.string()).optional(),
});

// ========================================
// ROUTE D'INSCRIPTION
// ========================================

export async function POST(request: NextRequest) {
  try {
    // Parser le body de la requête
    const body = await request.json();

    // Valider les données
    const validatedData = registerSchema.parse(body);

    // Appeler le service d'authentification
    const result = await authService.register(validatedData as RegisterRequest);

    // Retourner la réponse
    return NextResponse.json(
      {
        success: true,
        data: result.user,
        message: result.message,
      },
      { status: 201 },
    );
  } catch (error) {

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Données invalides",
          details: error.issues.map((e) => ({
            field: e.path.join("."),
            message: e.message,
          })),
        },
        { status: 400 },
      );
    }

    if (error instanceof Error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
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
