#!/usr/bin/env tsx
import * as dotenv from 'dotenv';
dotenv.config();

import nodemailer from 'nodemailer';

// Test direct de l'email sans base de données
async function testEmailDirect() {
  console.log('🧪 Test direct de l\'email SMTP...\n');

  const config = {
    host: process.env.SMTP_HOST || 'email-smtp.us-east-1.amazonaws.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: false, // Port 587 utilise STARTTLS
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
    username: config.auth.user,
    isAWSSES: config.host.includes('amazonaws.com')
  });

  try {
    const transporter = nodemailer.createTransporter(config);
    
    // Test de connexion
    console.log('🔌 Test de la connexion...');
    await transporter.verify();
    console.log('✅ Connexion SMTP établie!\n');
    
    // Test d'envoi
    console.log('📤 Envoi de l\'email de test...');
    const info = await transporter.sendMail({
      from: `${process.env.SMTP_FROM_NAME || 'OpenKola'} <${process.env.SMTP_FROM_EMAIL || 'noreply@openkola.com'}>`,
      to: 'misoniahubert@gmail.com',
      subject: 'Test Email Direct - OpenKola SMTP',
      text: 'Ceci est un test direct de l\'envoi d\'email via SMTP sans passer par la base de données.',
      html: `
        <h1>🎉 Test Email Direct - OpenKola</h1>
        <p>Félicitations ! Votre configuration SMTP fonctionne correctement.</p>
        <p><strong>Configuration testée :</strong></p>
        <ul>
          <li>Host: ${config.host}</li>
          <li>Port: ${config.port}</li>
          <li>Username: ${config.auth.user}</li>
          <li>Timestamp: ${new Date().toISOString()}</li>
        </ul>
        <p>Cet email a été envoyé directement via SMTP sans utiliser la base de données.</p>
      `
    });
    
    console.log('✅ Email envoyé avec succès!');
    console.log(`📧 Message ID: ${info.messageId}`);
    console.log(`📬 Destinataire: misoniahubert@gmail.com\n`);
    
    console.log('🎉 Test réussi ! La configuration SMTP fonctionne parfaitement.');
    
  } catch (error) {
    console.error('❌ Erreur lors du test email:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('ENOTFOUND')) {
        console.error('💡 Solution: Vérifiez votre connexion internet et DNS');
      } else if (error.message.includes('535 Authentication')) {
        console.error('💡 Solution: Vérifiez vos credentials SMTP');
      } else if (error.message.includes('ECONNREFUSED')) {
        console.error('💡 Solution: Vérifiez que le port 587 n\'est pas bloqué');
      }
    }
  }
}

testEmailDirect();