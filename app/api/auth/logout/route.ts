import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/modules/auth/auth.service';

// ========================================
// ROUTE DE DÉCONNEXION
// ========================================

export async function POST(request: NextRequest) {
  try {
    // Récupérer le refresh token depuis les cookies
    const refreshToken = request.cookies.get('refreshToken')?.value;
    
    if (refreshToken) {
      // Invalider le refresh token
      await authService.logout(refreshToken);
    }
    
    // Créer la réponse
    const response = NextResponse.json({
      success: true,
      message: 'Déconnexion réussie',
    });
    
    // Supprimer les cookies
    response.cookies.set('accessToken', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });
    
    response.cookies.set('refreshToken', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });
    
    return response;
    
  } catch (error) {
    console.error('Erreur lors de la déconnexion:', error);
    
    // Même si il y a une erreur, on supprime les cookies
    const response = NextResponse.json({
      success: true,
      message: 'Déconnexion effectuée',
    });
    
    response.cookies.set('accessToken', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });
    
    response.cookies.set('refreshToken', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });
    
    return response;
  }
}