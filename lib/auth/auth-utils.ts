import { NextRequest } from "next/server";
import { verifyAccessToken, JWTPayload } from "@/lib/jwt";

// ========================================
// TYPES
// ========================================

export interface AuthResult {
  success: boolean;
  userId?: string;
  email?: string;
  role?: string;
  error?: string;
}

// ========================================
// UTILITAIRES D'AUTHENTIFICATION
// ========================================

/**
 * Vérifie l'authentification d'une requête
 * Extrait et valide le JWT depuis les cookies ou headers
 */
export async function verifyAuth(request: NextRequest): Promise<AuthResult> {
  try {
    // 1. Vérifier le cookie en premier
    const cookieToken = request.cookies.get("accessToken")?.value;
    
    // 2. Si pas de cookie, vérifier le header Authorization
    const authHeader = request.headers.get("authorization");
    const bearerToken = authHeader?.startsWith("Bearer ") 
      ? authHeader.substring(7) 
      : null;
    
    // 3. Utiliser le token disponible
    const token = cookieToken || bearerToken;
    
    if (!token) {
      return {
        success: false,
        error: "Token d'authentification manquant"
      };
    }

    // 4. Vérifier et décoder le JWT
    try {
      const decoded = verifyAccessToken(token);
      
      if (!decoded) {
        return {
          success: false,
          error: "Token invalide"
        };
      }
      
      // 5. Vérifier que le token contient les informations nécessaires
      if (!decoded.userId) {
        return {
          success: false,
          error: "Token invalide - userId manquant"
        };
      }

      // 6. Retourner les informations d'authentification
      return {
        success: true,
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role as string
      };
    } catch (jwtError: any) {
      // Gestion des erreurs JWT spécifiques
      if (jwtError.message?.includes("expired")) {
        return {
          success: false,
          error: "Token expiré"
        };
      }
      
      if (jwtError.message?.includes("invalid")) {
        return {
          success: false,
          error: "Token invalide"
        };
      }
      
      return {
        success: false,
        error: jwtError.message || "Erreur d'authentification"
      };
    }
  } catch (error: any) {
    console.error("Erreur lors de la vérification d'authentification:", error);
    return {
      success: false,
      error: error.message || "Erreur d'authentification"
    };
  }
}


/**
 * Vérifie si un utilisateur a un rôle spécifique
 */
export function hasRole(authResult: AuthResult, allowedRoles: string[]): boolean {
  if (!authResult.success || !authResult.role) {
    return false;
  }
  
  return allowedRoles.includes(authResult.role);
}

/**
 * Middleware pour vérifier qu'un utilisateur est un créateur
 */
export async function verifyCreator(request: NextRequest): Promise<AuthResult> {
  const authResult = await verifyAuth(request);
  
  if (!authResult.success) {
    return authResult;
  }
  
  if (!hasRole(authResult, ["CREATOR", "ADMIN"])) {
    return {
      success: false,
      error: "Accès réservé aux créateurs de contenu"
    };
  }
  
  return authResult;
}

/**
 * Middleware pour vérifier qu'un utilisateur est un admin
 */
export async function verifyAdmin(request: NextRequest): Promise<AuthResult> {
  const authResult = await verifyAuth(request);
  
  if (!authResult.success) {
    return authResult;
  }
  
  if (!hasRole(authResult, ["ADMIN"])) {
    return {
      success: false,
      error: "Accès réservé aux administrateurs"
    };
  }
  
  return authResult;
}