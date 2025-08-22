import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/modules/auth/auth.service";
import { ResetPasswordRequest } from "@/shared/types";
import { z } from "zod";

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const resetPasswordSchema = z.object({
  email: z.string().email("Email invalide"),
  otpCode: z.string().length(6, "Le code OTP doit contenir 6 chiffres"),
  newPassword: z
    .string()
    .min(8, "Le nouveau mot de passe doit contenir au moins 8 caractères"),
});

// ========================================
// ROUTE DE RÉINITIALISATION DU MOT DE PASSE
// ========================================

export async function POST(request: NextRequest) {
  try {
    // Parser le body de la requête
    const body = await request.json();

    // Valider les données
    const validatedData = resetPasswordSchema.parse(body);

    // Appeler le service d'authentification
    const result = await authService.resetPassword(
      validatedData as ResetPasswordRequest,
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
