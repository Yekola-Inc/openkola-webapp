import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/modules/auth/auth.service";
import { VerifyOTPRequest } from "@/shared/types";
import { z } from "zod";

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const verifySchema = z.object({
  email: z.string().email("Email invalide"),
  otpCode: z.string().length(6, "Le code OTP doit contenir 6 chiffres"),
});

// ========================================
// ROUTE DE VÉRIFICATION OTP
// ========================================

export async function POST(request: NextRequest) {
  try {
    // Parser le body de la requête
    const body = await request.json();

    // Valider les données
    const validatedData = verifySchema.parse(body);

    // Appeler le service d'authentification
    const result = await authService.verifyOTP(
      validatedData as VerifyOTPRequest,
    );

    // Create la réponse with thes cookies
    const response = NextResponse.json({
      success: true,
      data: result.user,
      message: "Email vérifié avec succès",
    });

    // Définir les cookies sécurisés
    response.cookies.set("accessToken", result.tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: result.tokens.expiresIn,
      path: "/",
    });

    response.cookies.set("refreshToken", result.tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 jours
      path: "/",
    });

    return response;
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
