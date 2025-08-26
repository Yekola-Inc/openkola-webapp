import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma/client';
import { generateAccessToken, generateRefreshToken } from '@/lib/jwt';
import { emailService } from '@/lib/email/service';
import { 
  User, 
  LoginRequest, 
  RegisterRequest, 
  VerifyOTPRequest, 
  ForgotPasswordRequest,
  ResetPasswordRequest,
  AuthTokens 
} from '@/shared/types';
import { env } from '@/config/env';

// ========================================
// CONSTANTES
// ========================================

const SALT_ROUNDS = 12;
const OTP_EXPIRY_MINUTES = 15;
const OTP_LENGTH = 6;

// ========================================
// TYPES INTERNES
// ========================================

interface OTPData {
  code: string;
  expiresAt: Date;
}

// ========================================
// SERVICE D'AUTHENTIFICATION
// ========================================

export class AuthService {
  
  // ========================================
  // INSCRIPTION
  // ========================================
  
  async register(data: RegisterRequest): Promise<{ user: User; message: string }> {
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() }
    });
    
    if (existingUser) {
      throw new Error('Un utilisateur avec cet email existe déjà');
    }
    
    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
    
    // Générer un code OTP
    const otpData = this.generateOTP();
    
    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        country: data.country,
        city: data.city,
        timezone: data.timezone,
        languagesKnown: data.languagesKnown || [],
        languagesLearning: data.languagesLearning || [],
        otpCode: otpData.code,
        otpExpiresAt: otpData.expiresAt,
        status: 'PENDING_VERIFICATION',
        emailVerified: false,
      }
    });
    
    // Envoyer l'email avec l'OTP
    await emailService.sendOTPEmail({
      email: user.email,
      otpCode: otpData.code,
      firstName: user.firstName || 'Utilisateur',
      type: 'verification'
    });
    
    return {
      user: this.sanitizeUser(user),
      message: 'Inscription réussie. Vérifiez votre email pour activer votre compte.'
    };
  }
  
  // ========================================
  // VÉRIFICATION OTP
  // ========================================
  
  async verifyOTP(data: VerifyOTPRequest): Promise<{ user: User; tokens: AuthTokens }> {
    const user = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() }
    });
    
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }
    
    if (user.emailVerified) {
      throw new Error('Email déjà vérifié');
    }
    
    if (!user.otpCode || !user.otpExpiresAt) {
      throw new Error('Code OTP non trouvé ou expiré');
    }
    
    if (user.otpExpiresAt < new Date()) {
      throw new Error('Code OTP expiré');
    }
    
    if (user.otpCode !== data.otpCode) {
      throw new Error('Code OTP incorrect');
    }
    
    // Vérifier l'email et activer le compte
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        status: 'ACTIVE',
        otpCode: null,
        otpExpiresAt: null,
      }
    });
    
    // Générer les tokens
    const tokens = await this.generateTokens(updatedUser);
    
    return {
      user: this.sanitizeUser(updatedUser),
      tokens
    };
  }
  
  // ========================================
  // CONNEXION
  // ========================================
  
  async login(data: LoginRequest): Promise<any> {
    const user = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() }
    });
    
    if (!user) {
      throw new Error('Email ou mot de passe incorrect');
    }
    
    // Vérifier le mot de passe d'abord
    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Email ou mot de passe incorrect');
    }
    
    // Si l'email n'est pas vérifié, renvoyer automatiquement un nouveau code OTP
    if (!user.emailVerified) {
      // Générer un nouveau code OTP
      const otp = this.generateOTP();
      
      // Mettre à jour l'utilisateur avec le nouveau code OTP
      await prisma.user.update({
        where: { id: user.id },
        data: {
          otpCode: otp.code,
          otpExpiresAt: otp.expiresAt,
        }
      });
      
      // Envoyer l'email avec le code OTP
      await emailService.sendOTPEmail({
        email: user.email,
        otpCode: otp.code,
        firstName: user.firstName || 'Utilisateur',
        type: 'verification'
      });
      
      // Retourner une réponse spéciale indiquant qu'une vérification est requise
      return {
        requiresVerification: true,
        email: user.email,
        message: 'Un nouveau code de vérification a été envoyé à votre email'
      };
    }
    
    if (user.status !== 'ACTIVE') {
      throw new Error('Compte non actif. Contactez le support.');
    }
    
    // Générer les tokens
    const tokens = await this.generateTokens(user);
    
    return {
      user: this.sanitizeUser(user),
      tokens
    };
  }
  
  // ========================================
  // MOT DE PASSE OUBLIÉ
  // ========================================
  
  async forgotPassword(data: ForgotPasswordRequest): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() }
    });
    
    if (!user) {
      // Pour des raisons de sécurité, ne pas révéler si l'email existe
      return { message: 'Si cet email existe, vous recevrez un code de réinitialisation.' };
    }
    
    // Générer un nouveau code OTP
    const otpData = this.generateOTP();
    
    // Mettre à jour l'utilisateur avec le nouveau code OTP
    await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: otpData.code,
        otpExpiresAt: otpData.expiresAt,
      }
    });
    
    // Envoyer l'email avec l'OTP
    await emailService.sendOTPEmail({
      email: user.email,
      otpCode: otpData.code,
      firstName: user.firstName || 'Utilisateur',
      type: 'reset'
    });
    
    return { message: 'Si cet email existe, vous recevrez un code de réinitialisation.' };
  }
  
  // ========================================
  // RÉINITIALISATION DU MOT DE PASSE
  // ========================================
  
  async resetPassword(data: ResetPasswordRequest): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() }
    });
    
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }
    
    if (!user.otpCode || !user.otpExpiresAt) {
      throw new Error('Code OTP non trouvé ou expiré');
    }
    
    if (user.otpExpiresAt < new Date()) {
      throw new Error('Code OTP expiré');
    }
    
    if (user.otpCode !== data.otpCode) {
      throw new Error('Code OTP incorrect');
    }
    
    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(data.newPassword, SALT_ROUNDS);
    
    // Mettre à jour le mot de passe et nettoyer l'OTP
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        otpCode: null,
        otpExpiresAt: null,
      }
    });
    
    return { message: 'Mot de passe mis à jour avec succès' };
  }
  
  // ========================================
  // RENVOI OTP
  // ========================================
  
  async resendOTP(email: string): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });
    
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }
    
    if (user.emailVerified) {
      throw new Error('Email déjà vérifié');
    }
    
    // Générer un nouveau code OTP
    const otpData = this.generateOTP();
    
    // Mettre à jour l'utilisateur avec le nouveau code OTP
    await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: otpData.code,
        otpExpiresAt: otpData.expiresAt,
      }
    });
    
    // Envoyer l'email avec le nouveau OTP
    await emailService.sendOTPEmail({
      email: user.email,
      otpCode: otpData.code,
      firstName: user.firstName || 'Utilisateur',
      type: 'verification'
    });
    
    return { message: 'Nouveau code de vérification envoyé' };
  }
  
  // ========================================
  // RÉFRESH TOKEN
  // ========================================
  
  async refreshToken(refreshToken: string): Promise<{ tokens: AuthTokens }> {
    // TODO: Implémenter la logique de refresh token
    // Vérifier le refresh token dans la base de données
    // Générer de nouveaux tokens
    
    throw new Error('Refresh token non implémenté');
  }
  
  // ========================================
  // DÉCONNEXION
  // ========================================
  
  async logout(refreshToken: string): Promise<{ message: string }> {
    // TODO: Invalider le refresh token dans la base de données
    
    return { message: 'Déconnexion réussie' };
  }
  
  // ========================================
  // MÉTHODES PRIVÉES
  // ========================================
  
  private generateOTP(): OTPData {
    const code = Math.random().toString().slice(2, 2 + OTP_LENGTH);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    
    return { code, expiresAt };
  }
  
  private async generateTokens(user: any): Promise<AuthTokens> {
    const accessToken = generateAccessToken(user);
    
    // Créer un refresh token en base
    const refreshTokenRecord = await prisma.refreshToken.create({
      data: {
        token: '', // Sera mis à jour après génération
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
        userId: user.id,
      }
    });
    
    const refreshToken = generateRefreshToken(user.id, refreshTokenRecord.id);
    
    // Mettre à jour le refresh token en base avec la valeur générée
    await prisma.refreshToken.update({
      where: { id: refreshTokenRecord.id },
      data: { token: refreshToken }
    });
    
    return {
      accessToken,
      refreshToken,
      expiresIn: 7 * 24 * 60 * 60, // 7 jours en secondes
    };
  }
  
  private sanitizeUser(user: any): User {
    const { password, otpCode, otpExpiresAt, refreshTokens, ...sanitizedUser } = user;
    
    return {
      ...sanitizedUser,
      languagesKnown: Array.isArray(user.languagesKnown) ? user.languagesKnown : [],
      languagesLearning: Array.isArray(user.languagesLearning) ? user.languagesLearning : [],
    } as User;
  }
}

export const authService = new AuthService();
