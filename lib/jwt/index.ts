import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '@/config/env';
import { User, UserRole } from '@/shared/types';

// ========================================
// TYPES JWT
// ========================================

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  userId: string;
  tokenId: string;
  iat?: number;
  exp?: number;
}

// ========================================
// GÉNÉRATION DE TOKENS
// ========================================

export function generateAccessToken(user: Pick<User, 'id' | 'email' | 'role'>): string {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: '7d',
    issuer: 'openkola',
    audience: 'openkola-users',
  });
}

export function generateRefreshToken(userId: string, tokenId: string): string {
  const payload: RefreshTokenPayload = {
    userId,
    tokenId,
  };

  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: '30d',
    issuer: 'openkola',
    audience: 'openkola-users',
  });
}

// ========================================
// VÉRIFICATION DE TOKENS
// ========================================

export function verifyAccessToken(token: string): JWTPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      issuer: 'openkola',
      audience: 'openkola-users',
    }) as JWTPayload;
    
    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token expiré');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Token invalide');
    }
    throw new Error('Erreur de vérification du token');
  }
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET, {
      issuer: 'openkola',
      audience: 'openkola-users',
    }) as RefreshTokenPayload;
    
    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token de rafraîchissement expiré');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Token de rafraîchissement invalide');
    }
    throw new Error('Erreur de vérification du token de rafraîchissement');
  }
}

// ========================================
// UTILITAIRES
// ========================================

export function decodeToken(token: string): any {
  try {
    return jwt.decode(token);
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwt.decode(token) as any;
    if (!decoded || !decoded.exp) return true;
    
    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  } catch {
    return true;
  }
}

export function getTokenExpiration(token: string): Date | null {
  try {
    const decoded = jwt.decode(token) as any;
    if (!decoded || !decoded.exp) return null;
    
    return new Date(decoded.exp * 1000);
  } catch {
    return null;
  }
}
