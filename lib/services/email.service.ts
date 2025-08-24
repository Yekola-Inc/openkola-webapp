// ========================================
// SERVICE D'ENVOI D'EMAILS
// ========================================

export interface EmailTemplate {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface WelcomeEmailData {
  firstName: string;
  email: string;
}

export interface EnrollmentEmailData {
  firstName: string;
  email: string;
  courseTitle: string;
  courseSlug: string;
}

export interface CompletionEmailData {
  firstName: string;
  email: string;
  courseTitle: string;
  certificateId?: string;
  finalScore?: number;
}

export interface CertificateEmailData {
  firstName: string;
  email: string;
  courseTitle: string;
  certificateNumber: string;
  certificateId: string;
}

export class EmailService {
  private static baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  // ========================================
  // ENVOI D'EMAIL (simulation)
  // ========================================

  static async sendEmail(template: EmailTemplate): Promise<boolean> {
    try {
      // Dans un environnement de production, vous intégreriez un service d'email
      // comme SendGrid, AWS SES, NodeMailer, Resend, etc.
      
      if (process.env.NODE_ENV === "development") {
        console.log("📧 Email simulation:");
        console.log(`To: ${template.to}`);
        console.log(`Subject: ${template.subject}`);
        console.log(`HTML: ${template.html}`);
        console.log("────────────────────────────────────");
      }

      // Simulation d'envoi réussi
      return true;
    } catch (error) {
      console.error("Erreur envoi email:", error);
      return false;
    }
  }

  // ========================================
  // EMAIL DE BIENVENUE
  // ========================================

  static async sendWelcomeEmail(data: WelcomeEmailData): Promise<boolean> {
    const template: EmailTemplate = {
      to: data.email,
      subject: "Bienvenue sur OpenKola ! 🎓",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f9f9f9; }
            .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 20px; text-align: center; }
            .content { padding: 30px 20px; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Bienvenue sur OpenKola !</h1>
              <p>Votre parcours d'apprentissage commence maintenant</p>
            </div>
            <div class="content">
              <h2>Bonjour ${data.firstName} !</h2>
              <p>Nous sommes ravis de vous accueillir dans la communauté OpenKola, votre nouvelle plateforme d'apprentissage en ligne.</p>
              
              <h3>Que pouvez-vous faire dès maintenant ?</h3>
              <ul>
                <li>✅ Explorer notre catalogue de cours</li>
                <li>🎯 Vous inscrire à vos premiers cours</li>
                <li>📚 Commencer votre apprentissage</li>
                <li>🏆 Obtenir vos premiers certificats</li>
              </ul>
              
              <a href="${this.baseUrl}/catalog" class="button">Explorer les cours</a>
              
              <p>Si vous avez des questions, notre équipe de support est là pour vous aider.</p>
              
              <p>Bonne apprentissage !<br>L'équipe OpenKola</p>
            </div>
            <div class="footer">
              <p>© 2025 OpenKola. Tous droits réservés.</p>
              <p><a href="${this.baseUrl}">Accéder à la plateforme</a></p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Bienvenue sur OpenKola !
        
        Bonjour ${data.firstName},
        
        Nous sommes ravis de vous accueillir dans la communauté OpenKola.
        
        Explorez nos cours : ${this.baseUrl}/catalog
        
        L'équipe OpenKola
      `
    };

    return this.sendEmail(template);
  }

  // ========================================
  // EMAIL D'INSCRIPTION AU COURS
  // ========================================

  static async sendEnrollmentEmail(data: EnrollmentEmailData): Promise<boolean> {
    const template: EmailTemplate = {
      to: data.email,
      subject: `Inscription confirmée : ${data.courseTitle} ✅`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f9f9f9; }
            .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
            .header { background: #10b981; color: white; padding: 30px 20px; text-align: center; }
            .content { padding: 30px 20px; }
            .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Inscription confirmée !</h1>
              <p>Vous êtes maintenant inscrit(e) au cours</p>
            </div>
            <div class="content">
              <h2>Bonjour ${data.firstName} !</h2>
              <p>Félicitations ! Votre inscription au cours <strong>"${data.courseTitle}"</strong> a été confirmée avec succès.</p>
              
              <h3>Prochaines étapes :</h3>
              <ul>
                <li>📖 Commencez votre première leçon</li>
                <li>📝 Participez aux quiz et activités</li>
                <li>💬 Rejoignez les discussions</li>
                <li>🎯 Suivez votre progression</li>
              </ul>
              
              <a href="${this.baseUrl}/courses/${data.courseSlug}" class="button">Commencer le cours</a>
              
              <p>Nous vous souhaitons un excellent apprentissage !</p>
              
              <p>Cordialement,<br>L'équipe OpenKola</p>
            </div>
            <div class="footer">
              <p>© 2025 OpenKola. Tous droits réservés.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Inscription confirmée : ${data.courseTitle}
        
        Bonjour ${data.firstName},
        
        Votre inscription au cours "${data.courseTitle}" a été confirmée.
        
        Commencer le cours : ${this.baseUrl}/courses/${data.courseSlug}
        
        L'équipe OpenKola
      `
    };

    return this.sendEmail(template);
  }

  // ========================================
  // EMAIL DE COMPLETION DE COURS
  // ========================================

  static async sendCompletionEmail(data: CompletionEmailData): Promise<boolean> {
    const template: EmailTemplate = {
      to: data.email,
      subject: `🎉 Félicitations ! Cours "${data.courseTitle}" terminé`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f9f9f9; }
            .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 40px 20px; text-align: center; }
            .content { padding: 30px 20px; }
            .button { display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .score-badge { background: #10b981; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; margin: 10px 0; }
            .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Félicitations !</h1>
              <p>Vous avez terminé votre cours avec succès</p>
            </div>
            <div class="content">
              <h2>Bravo ${data.firstName} !</h2>
              <p>Nous sommes fiers de vous annoncer que vous avez terminé le cours <strong>"${data.courseTitle}"</strong> avec succès !</p>
              
              ${data.finalScore ? `
                <div style="text-align: center; margin: 20px 0;">
                  <div class="score-badge">Score final : ${data.finalScore}%</div>
                </div>
              ` : ""}
              
              <h3>Vos accomplissements :</h3>
              <ul>
                <li>✅ Toutes les leçons complétées</li>
                <li>📊 Quiz et évaluations réussis</li>
                <li>🎯 Objectifs d'apprentissage atteints</li>
                ${data.certificateId ? '<li>🏆 Certificat de completion obtenu</li>' : ''}
              </ul>
              
              ${data.certificateId ? `
                <a href="${this.baseUrl}/certificates/${data.certificateId}" class="button">Télécharger mon certificat</a>
              ` : ''}
              
              <h3>Et maintenant ?</h3>
              <p>Continuez votre parcours d'apprentissage en explorant d'autres cours qui pourraient vous intéresser.</p>
              
              <a href="${this.baseUrl}/catalog" class="button">Découvrir plus de cours</a>
              
              <p>Encore félicitations pour cet accomplissement !<br>L'équipe OpenKola</p>
            </div>
            <div class="footer">
              <p>© 2025 OpenKola. Tous droits réservés.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        🎉 Félicitations ! Cours "${data.courseTitle}" terminé
        
        Bravo ${data.firstName} !
        
        Vous avez terminé le cours "${data.courseTitle}" avec succès !
        ${data.finalScore ? `Score final : ${data.finalScore}%` : ''}
        
        ${data.certificateId ? `Télécharger votre certificat : ${this.baseUrl}/certificates/${data.certificateId}` : ''}
        
        Découvrir plus de cours : ${this.baseUrl}/catalog
        
        L'équipe OpenKola
      `
    };

    return this.sendEmail(template);
  }

  // ========================================
  // EMAIL DE CERTIFICAT
  // ========================================

  static async sendCertificateEmail(data: CertificateEmailData): Promise<boolean> {
    const template: EmailTemplate = {
      to: data.email,
      subject: `🏆 Votre certificat OpenKola est prêt !`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f9f9f9; }
            .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 40px 20px; text-align: center; }
            .content { padding: 30px 20px; }
            .button { display: inline-block; background: #8b5cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .certificate-info { background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #8b5cf6; }
            .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🏆 Votre certificat est prêt !</h1>
              <p>Félicitations pour votre réussite</p>
            </div>
            <div class="content">
              <h2>Excellente nouvelle ${data.firstName} !</h2>
              <p>Votre certificat de réussite pour le cours <strong>"${data.courseTitle}"</strong> a été généré et est maintenant disponible au téléchargement.</p>
              
              <div class="certificate-info">
                <h3>📋 Informations du certificat</h3>
                <p><strong>Cours :</strong> ${data.courseTitle}</p>
                <p><strong>Numéro de certificat :</strong> ${data.certificateNumber}</p>
                <p><strong>Date d'obtention :</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
                <p><strong>Bénéficiaire :</strong> ${data.firstName}</p>
              </div>
              
              <h3>Comment utiliser votre certificat ?</h3>
              <ul>
                <li>📄 Téléchargez-le au format PDF</li>
                <li>💼 Ajoutez-le à votre CV ou LinkedIn</li>
                <li>🔗 Partagez-le sur les réseaux sociaux</li>
                <li>📁 Conservez-le dans votre portfolio</li>
              </ul>
              
              <a href="${this.baseUrl}/certificates/${data.certificateId}" class="button">Télécharger mon certificat</a>
              
              <p>Ce certificat atteste de votre engagement et de votre réussite dans ce domaine d'apprentissage.</p>
              
              <p>Félicitations encore une fois !<br>L'équipe OpenKola</p>
            </div>
            <div class="footer">
              <p>© 2025 OpenKola. Tous droits réservés.</p>
              <p>Certificat N° ${data.certificateNumber}</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        🏆 Votre certificat OpenKola est prêt !
        
        Excellente nouvelle ${data.firstName} !
        
        Votre certificat pour le cours "${data.courseTitle}" est disponible.
        Numéro de certificat : ${data.certificateNumber}
        
        Télécharger : ${this.baseUrl}/certificates/${data.certificateId}
        
        L'équipe OpenKola
      `
    };

    return this.sendEmail(template);
  }

  // ========================================
  // EMAIL DE RAPPEL D'ACTIVITÉ
  // ========================================

  static async sendActivityReminderEmail(data: {
    firstName: string;
    email: string;
    inactiveDays: number;
  }): Promise<boolean> {
    const template: EmailTemplate = {
      to: data.email,
      subject: "📚 N'oubliez pas de continuer votre apprentissage !",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f9f9f9; }
            .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
            .header { background: #3b82f6; color: white; padding: 30px 20px; text-align: center; }
            .content { padding: 30px 20px; }
            .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📚 Votre apprentissage vous attend !</h1>
              <p>Il est temps de reprendre vos cours</p>
            </div>
            <div class="content">
              <h2>Bonjour ${data.firstName} !</h2>
              <p>Nous avons remarqué que vous n'avez pas visité votre espace d'apprentissage depuis ${data.inactiveDays} jours. Vos cours vous attendent !</p>
              
              <h3>Pourquoi continuer maintenant ?</h3>
              <ul>
                <li>🎯 Maintenez votre élan d'apprentissage</li>
                <li>📈 Continuez votre progression</li>
                <li>🏆 Rapprochez-vous de vos objectifs</li>
                <li>💡 Acquérez de nouvelles compétences</li>
              </ul>
              
              <a href="${this.baseUrl}/dashboard" class="button">Reprendre mes cours</a>
              
              <p>Même 15 minutes par jour peuvent faire la différence dans votre parcours d'apprentissage.</p>
              
              <p>À bientôt sur la plateforme !<br>L'équipe OpenKola</p>
            </div>
            <div class="footer">
              <p>© 2025 OpenKola. Tous droits réservés.</p>
              <p><a href="${this.baseUrl}/profile/notifications">Gérer mes notifications</a></p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        📚 Votre apprentissage vous attend !
        
        Bonjour ${data.firstName},
        
        Vous n'avez pas visité votre espace depuis ${data.inactiveDays} jours.
        Il est temps de reprendre vos cours !
        
        Reprendre : ${this.baseUrl}/dashboard
        
        L'équipe OpenKola
      `
    };

    return this.sendEmail(template);
  }
}