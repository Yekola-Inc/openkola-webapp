import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/modules/auth/auth.service';
import { LoginRequest } from '@/shared/types';
import { z } from 'zod';

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Le mot de passe est requis'),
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
    
    // Créer la réponse avec les cookies
    const response = NextResponse.json({
      success: true,
      data: result.user,
      message: 'Connexion réussie',
    });
    
    // Définir les cookies sécurisés
    response.cookies.set('accessToken', result.tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: result.tokens.expiresIn,
      path: '/',
    });
    
    response.cookies.set('refreshToken', result.tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60, // 30 jours
      path: '/',
    });
    
    return response;
    
  } catch (error) {
    console.error('Erreur lors de la connexion:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        error: 'Données invalides',
        details: error.issues.map(e => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      }, { status: 400 });
    }
    
    if (error instanceof Error) {
      return NextResponse.json({
        success: false,
        error: error.message,
      }, { status: 400 });
    }
    
    return NextResponse.json({
      success: false,
      error: 'Erreur interne du serveur',
    }, { status: 500 });
  }
}
