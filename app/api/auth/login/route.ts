import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { authService } from "@/modules/auth/auth.service";
import { LoginRequest } from "@/shared/types";

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(1, "Le mot de passe est requis"),
});

// ========================================
// ROUTE DE CONNEXION
// ========================================

export async function POST(request: NextRequest) {
  try {
    // Parser le body de la requête
    const body = await request.json();

    // Valider les données
    const validatedData = loginSchema.parse(body);

    // Appeler le service d'authentification
    const result = await authService.login(validatedData as LoginRequest);

    // Vérifier si une vérification d'email est requise
    if ('requiresVerification' in result && result.requiresVerification) {
      return NextResponse.json({
        success: false,
        requiresVerification: true,
        email: result.email,
        message: result.message,
      }, { status: 403 });
    }

    // Créer la réponse avec les cookies
    const response = NextResponse.json({
      success: true,
      data: result.user,
      message: "Connexion réussie",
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
