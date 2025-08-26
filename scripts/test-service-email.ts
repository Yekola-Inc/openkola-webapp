#!/usr/bin/env tsx
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env' });


import { emailService } from '../lib/email/service';

async function testServiceEmail() {
  console.log('🧪 Test du service email...\n');
  
  try {
    // Test de la connexion
    const isConnected = await emailService.testConnection();
    
    if (!isConnected) {
      console.error('❌ Impossible de se connecter');
      return;
    }
    
    console.log('✅ Connexion réussie! Test d\'envoi...\n');
    
    // Test d'envoi
    await emailService.sendEmail({
      to: 'hubert@yekola.app',
      subject: 'Test Email - Service OpenKola',
      html: '<h1>Test Service Email</h1><p>Cet email teste le service email d\'OpenKola.</p>',
      text: 'Test Service Email\n\nCet email teste le service email d\'OpenKola.'
    });
    
    console.log('✅ Email envoyé avec succès via le service!');
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

testServiceEmail();