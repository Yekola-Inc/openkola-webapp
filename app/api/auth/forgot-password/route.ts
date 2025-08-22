import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { authService } from "@/modules/auth/auth.service";
import { ForgotPasswordRequest } from "@/shared/types";

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const forgotPasswordSchema = z.object({
  email: z.string().email("Email invalide"),
});

// ========================================
// ROUTE MOT DE PASSE OUBLIÉ
// ========================================

export async function POST(request: NextRequest) {
  try {
    // Parser le body de la requête
    const body = await request.json();

    // Valider les données
    const validatedData = forgotPasswordSchema.parse(body);

    // Appeler le service d'authentification
    const result = await authService.forgotPassword(
      validatedData as ForgotPasswordRequest,
    );

    // Retourner la réponse
    return NextResponse.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Email invalide",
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
