import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/modules/auth/auth.service";
import { z } from "zod";

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const resendOTPSchema = z.object({
  email: z.string().email("Email invalide"),
});

// ========================================
// ROUTE DE RENVOI OTP
// ========================================

export async function POST(request: NextRequest) {
  try {
    // Parser le body de la requête
    const body = await request.json();

    // Valider les données
    const validatedData = resendOTPSchema.parse(body);

    // Appeler le service d'authentification pour renvoyer l'OTP
    const result = await authService.resendOTP(validatedData.email);

    // Retourner la réponse
    return NextResponse.json(
      {
        success: true,
        message: result.message,
      },
      { status: 200 },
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
