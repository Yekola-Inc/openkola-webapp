#!/usr/bin/env tsx
import * as dotenv from 'dotenv';
import { emailService } from '../lib/email/service';

// Charger les variables d'environnement
dotenv.config();

async function testEmail() {
  console.log('🧪 Test de connexion SMTP...\n');
  
  // Test de connexion
  const isConnected = await emailService.testConnection();
  
  if (!isConnected) {
    console.error('❌ Impossible de se connecter au serveur SMTP');
    console.log('\n📋 Vérifiez votre configuration:');
    console.log('   SMTP_HOST:', process.env.SMTP_HOST);
    console.log('   SMTP_PORT:', process.env.SMTP_PORT);
    console.log('   SMTP_USERNAME:', process.env.SMTP_USERNAME ? '✓ Défini' : '✗ Manquant');
    console.log('   SMTP_PASSWORD:', process.env.SMTP_PASSWORD ? '✓ Défini' : '✗ Manquant');
    console.log('   SMTP_FROM_EMAIL:', process.env.SMTP_FROM_EMAIL);
    return;
  }
  
  console.log('✅ Connexion SMTP réussie!\n');
  
  // Test d'envoi (optionnel)
  const testEmailAddress = process.argv[2];
  if (testEmailAddress) {
    console.log(`📧 Envoi d'un email de test à: ${testEmailAddress}\n`);
    
    try {
      await emailService.sendEmail({
        to: testEmailAddress,
        subject: 'Test Email - OpenKola Platform',
        html: `
          <h1>Test Email</h1>
          <p>Ceci est un email de test envoyé depuis la plateforme OpenKola.</p>
          <p>Si vous recevez cet email, la configuration SMTP fonctionne correctement!</p>
          <p>Date: ${new Date().toLocaleString()}</p>
        `,
        text: `Test Email\n\nCeci est un email de test envoyé depuis la plateforme OpenKola.\nSi vous recevez cet email, la configuration SMTP fonctionne correctement!\nDate: ${new Date().toLocaleString()}`
      });
      
      console.log('✅ Email de test envoyé avec succès!');
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi:', error);
    }
  } else {
    console.log('💡 Pour envoyer un email de test, utilisez:');
    console.log('   npm run test:email votre@email.com');
  }
}

testEmail().catch(console.error);