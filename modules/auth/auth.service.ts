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
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() }
    });
    
    if (existingUser) {
      throw new Error('A user with this email already exists');
    }
    
    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
    
    // Generate OTP code
    const otpData = this.generateOTP();
    
    // Create user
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
      message: 'Registration successful. Check your email to activate your account.'
    };
  }
  
  // ========================================
  // OTP VERIFICATION
  // ========================================
  
  async verifyOTP(data: VerifyOTPRequest): Promise<{ user: User; tokens: AuthTokens }> {
    const user = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() }
    });
    
    if (!user) {
      throw new Error('User not found');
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
    
    // Verify email and activate account
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        status: 'ACTIVE',
        otpCode: null,
        otpExpiresAt: null,
      }
    });
    
    // Generate tokens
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
    
    // Verify password first
    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Email ou mot de passe incorrect');
    }
    
    // If email is not verified, automatically send a new OTP code
    if (!user.emailVerified) {
      // Generate new OTP code
      const otp = this.generateOTP();
      
      // Update user with new OTP code
      await prisma.user.update({
        where: { id: user.id },
        data: {
          otpCode: otp.code,
          otpExpiresAt: otp.expiresAt,
        }
      });
      
      // Envoyer l'email with the code OTP
      await emailService.sendOTPEmail({
        email: user.email,
        otpCode: otp.code,
        firstName: user.firstName || 'User',
        type: 'verification'
      });
      
      // Return special response indicating verification is required
      return {
        requiresVerification: true,
        email: user.email,
        message: 'Un nouveau code de vérification a été envoyé à votre email'
      };
    }
    
    if (user.status !== 'ACTIVE') {
      throw new Error('Compte non actif. Contactez le support.');
    }
    
    // Generate tokens
    const tokens = await this.generateTokens(user);
    
    return {
      user: this.sanitizeUser(user),
      tokens
    };
  }
  
  // ========================================
  // FORGOT PASSWORD
  // ========================================
  
  async forgotPassword(data: ForgotPasswordRequest): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() }
    });
    
    if (!user) {
      // For security reasons, don't reveal if email exists
      return { message: 'Si cet email existe, vous recevrez un code de réinitialisation.' };
    }
    
    // Generate new OTP code
    const otpData = this.generateOTP();
    
    // Update user with new OTP code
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
  // PASSWORD RESET
  // ========================================
  
  async resetPassword(data: ResetPasswordRequest): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() }
    });
    
    if (!user) {
      throw new Error('User not found');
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
    
    // Update password and clear OTP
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
      throw new Error('User not found');
    }
    
    if (user.emailVerified) {
      throw new Error('Email déjà vérifié');
    }
    
    // Generate new OTP code
    const otpData = this.generateOTP();
    
    // Update user with new OTP code
    await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: otpData.code,
        otpExpiresAt: otpData.expiresAt,
      }
    });
    
    // Envoyer l'email with the nouveau OTP
    await emailService.sendOTPEmail({
      email: user.email,
      otpCode: otpData.code,
      firstName: user.firstName || 'Utilisateur',
      type: 'verification'
    });
    
    return { message: 'Nouveau code de vérification envoyé' };
  }
  
  // ========================================
  // REFRESH TOKEN
  // ========================================
  
  async refreshToken(refreshToken: string): Promise<{ tokens: AuthTokens }> {
    // TODO: Implement refresh token logic
    // Verify refresh token in database
    // Generate new tokens
    
    throw new Error('Refresh token non implémenté');
  }
  
  // ========================================
  // LOGOUT
  // ========================================
  
  async logout(refreshToken: string): Promise<{ message: string }> {
    // TODO: Invalidate refresh token in database
    
    return { message: 'Déconnexion réussie' };
  }
  
  // ========================================
  // PRIVATE METHODS
  // ========================================
  
  private generateOTP(): OTPData {
    const code = Math.random().toString().slice(2, 2 + OTP_LENGTH);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    
    return { code, expiresAt };
  }
  
  private async generateTokens(user: any): Promise<AuthTokens> {
    const accessToken = generateAccessToken(user);
    
    // Create refresh token in database
    const refreshTokenRecord = await prisma.refreshToken.create({
      data: {
        token: '', // Will be updated after generation
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
        userId: user.id,
      }
    });
    
    const refreshToken = generateRefreshToken(user.id, refreshTokenRecord.id);
    
    // Update refresh token in database with generated value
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
