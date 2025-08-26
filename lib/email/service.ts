import * as dotenv from 'dotenv';
dotenv.config();

import nodemailer from 'nodemailer';
import { renderFile } from 'ejs';
import { join } from 'path';
import { env } from '@/config/env';

// ========================================
// TYPES
// ========================================

export interface EmailOptions {
  to: string;
  subject: string;
  template?: string;
  context?: Record<string, any>;
  html?: string;
  text?: string;
}

export interface OTPEmailData {
  email: string;
  otpCode: string;
  firstName?: string;
  type: 'verification' | 'reset' | 'login';
}

// ========================================
// CONFIGURATION TRANSPORTER
// ========================================

const createTransporter = () => {
  // Configuration exacte qui fonctionne dans le script debug
  const config = {
    host: process.env.SMTP_HOST || 'email-smtp.us-east-1.amazonaws.com',
    port: Number(process.env.SMTP_PORT || '587'),
    secure: false, // Port 587 utilise STARTTLS, pas SSL direct
    auth: {
      user: process.env.SMTP_USERNAME,
      pass: process.env.SMTP_PASSWORD
    },
    tls: {
      rejectUnauthorized: false
    }
  };

  console.log('📧 Configuration SMTP:', {
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: !!config.auth?.user,
    isAWSSES: (process.env.SMTP_HOST || '').includes('amazonaws.com')
  });

  return nodemailer.createTransport(config);
};

// ========================================
// SERVICE EMAIL
// ========================================

class EmailService {
  private transporter = createTransporter();
  private templatesPath = join(process.cwd(), 'lib/email/templates');

  /**
   * Envoyer un email générique
   */
  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      let html = options.html;
      let text = options.text;

      // Rendre le template si fourni
      if (options.template && options.context) {
        const templatePath = join(this.templatesPath, `${options.template}.ejs`);
        html = await renderFile(templatePath, options.context);
        
        // Générer version texte si pas fournie
        if (!text) {
          text = this.htmlToText(html);
        }
      }

      const mailOptions = {
        from: `${process.env.SMTP_FROM_NAME || 'OpenKola'} <${process.env.SMTP_FROM_EMAIL || 'noreply@openkola.com'}>`,
        to: options.to,
        subject: options.subject,
        html,
        text,
        headers: {
          'X-Mailer': 'OpenKola Platform',
          'X-Priority': '3',
        },
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('📧 Email envoyé:', result.messageId);
    } catch (error) {
      console.error('❌ Erreur envoi email:', error);
      throw new Error(`Erreur lors de l'envoi de l'email: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
    }
  }

  /**
   * Envoyer un code OTP
   */
  async sendOTPEmail(data: OTPEmailData): Promise<void> {
    const subjects = {
      verification: 'Vérifiez votre compte OpenKola',
      reset: 'Réinitialisation de votre mot de passe OpenKola',
      login: 'Code de connexion OpenKola',
    };

    const templates = {
      verification: 'otp-verification',
      reset: 'otp-reset',
      login: 'otp-login',
    };

    await this.sendEmail({
      to: data.email,
      subject: subjects[data.type],
      template: templates[data.type],
      context: {
        firstName: data.firstName || 'Utilisateur',
        otpCode: data.otpCode,
        platformName: 'OpenKola',
        supportEmail: process.env.SMTP_FROM_EMAIL || 'noreply@openkola.com',
        year: new Date().getFullYear(),
        type: data.type,
      },
    });
  }

  /**
   * Envoyer un email de bienvenue
   */
  async sendWelcomeEmail(email: string, firstName: string = 'Utilisateur'): Promise<void> {
    await this.sendEmail({
      to: email,
      subject: 'Bienvenue sur OpenKola ! 🎉',
      template: 'welcome',
      context: {
        firstName,
        platformName: 'OpenKola',
        supportEmail: process.env.SMTP_FROM_EMAIL || 'noreply@openkola.com',
        year: new Date().getFullYear(),
        loginUrl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/login`,
        exploreUrl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/courses`,
      },
    });
  }

  /**
   * Envoyer une notification de nouveau cours
   */
  async sendCourseNotification(
    email: string,
    courseTitle: string,
    courseUrl: string,
    firstName: string = 'Utilisateur'
  ): Promise<void> {
    await this.sendEmail({
      to: email,
      subject: `Nouveau cours disponible : ${courseTitle}`,
      template: 'course-notification',
      context: {
        firstName,
        courseTitle,
        courseUrl,
        platformName: 'OpenKola',
        supportEmail: process.env.SMTP_FROM_EMAIL || 'noreply@openkola.com',
        year: new Date().getFullYear(),
      },
    });
  }

  /**
   * Tester la connexion SMTP
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      console.log('✅ Connexion SMTP établie');
      return true;
    } catch (error) {
      console.error('❌ Erreur connexion SMTP:', error);
      return false;
    }
  }

  /**
   * Convertir HTML en texte brut simple
   */
  private htmlToText(html: string): string {
    return html
      .replace(/<[^>]*>/g, '') // Supprimer les balises HTML
      .replace(/&nbsp;/g, ' ') // Remplacer les espaces insécables
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ') // Normaliser les espaces
      .trim();
  }
}

// ========================================
// EXPORT SINGLETON
// ========================================

export const emailService = new EmailService();
export default emailService;