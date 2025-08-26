#!/usr/bin/env tsx
import * as dotenv from 'dotenv';
dotenv.config();

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

async function testLoginWithUnverifiedEmail() {
  console.log('🔐 Test de connexion avec email non vérifié...\n');
  
  const prisma = new PrismaClient({
    log: ['warn', 'error'],
  });

  try {
    // 1. Trouver ou créer un utilisateur test avec email non vérifié
    console.log('👤 Recherche/création d\'un utilisateur test...');
    
    const testEmail = 'test.unverified@example.com';
    const testPassword = 'TestPassword123!';
    
    let testUser = await prisma.user.findUnique({
      where: { email: testEmail }
    });
    
    if (!testUser) {
      const hashedPassword = await bcrypt.hash(testPassword, 12);
      testUser = await prisma.user.create({
        data: {
          email: testEmail,
          password: hashedPassword,
          firstName: 'Test',
          lastName: 'Unverified',
          emailVerified: false,
          status: 'PENDING_VERIFICATION',
        }
      });
      console.log('✅ Utilisateur test créé:', testEmail);
    } else {
      // S'assurer que l'utilisateur n'est pas vérifié
      await prisma.user.update({
        where: { id: testUser.id },
        data: {
          emailVerified: false,
          status: 'PENDING_VERIFICATION',
          otpCode: null,
          otpExpiresAt: null
        }
      });
      console.log('✅ Utilisateur test existant réinitialisé:', testEmail);
    }
    
    // 2. Tenter de se connecter via l'API
    console.log('\n🔑 Tentative de connexion avec email non vérifié...');
    
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });
    
    const result = await response.json();
    
    console.log('\n📬 Réponse de l\'API:');
    console.log('Status:', response.status);
    console.log('Body:', JSON.stringify(result, null, 2));
    
    if (result.requiresVerification) {
      console.log('\n✅ Test réussi! Le système a correctement:');
      console.log('  1. Détecté que l\'email n\'est pas vérifié');
      console.log('  2. Renvoyé un code OTP automatiquement');
      console.log('  3. Retourné requiresVerification: true');
      console.log('  4. Message:', result.message);
      
      // Vérifier que l'OTP a été sauvegardé en base
      const updatedUser = await prisma.user.findUnique({
        where: { email: testEmail },
        select: { otpCode: true, otpExpiresAt: true }
      });
      
      if (updatedUser?.otpCode && updatedUser?.otpExpiresAt) {
        console.log('\n✅ Code OTP généré et stocké en base de données');
        console.log('  - Code OTP:', updatedUser.otpCode);
        console.log('  - Expire à:', updatedUser.otpExpiresAt);
      }
    } else {
      console.log('\n❌ Test échoué: La vérification d\'email n\'a pas été détectée');
    }
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testLoginWithUnverifiedEmail();