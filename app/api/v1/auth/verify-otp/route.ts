import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/modules/auth/auth.service";
import { VerifyOTPRequest } from "@/shared/types";
import { z } from "zod";

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const verifyOTPSchema = z.object({
  email: z.string().email("Email invalide"),
  otpCode: z
    .string()
    .min(6, "Le code OTP doit contenir 6 chiffres")
    .max(6, "Le code OTP doit contenir 6 chiffres"),
});

// ========================================
// ROUTE DE VÉRIFICATION OTP
// ========================================

export async function POST(request: NextRequest) {
  try {
    // Parser le body de la requête
    const body = await request.json();

    // Valider les données
    const validatedData = verifyOTPSchema.parse(body);

    // Appeler le service d'authentification
    const result = await authService.verifyOTP(
      validatedData as VerifyOTPRequest,
    );

    // Retourner la réponse with thes tokens
    return NextResponse.json(
      {
        success: true,
        data: {
          user: result.user,
          tokens: result.tokens,
        },
        message: "Email vérifié avec succès",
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
