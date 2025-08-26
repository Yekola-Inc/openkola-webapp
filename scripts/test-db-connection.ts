#!/usr/bin/env tsx
import * as dotenv from 'dotenv';
dotenv.config();

import { PrismaClient } from '@prisma/client';

async function testDatabaseConnection() {
  console.log('🔌 Test de connexion directe à la base de données...\n');
  
  const prisma = new PrismaClient({
    log: ['info', 'warn', 'error'],
  });

  try {
    console.log('📊 Test de connexion Prisma...');
    
    // Test basique de connexion
    await prisma.$connect();
    console.log('✅ Connexion Prisma établie!\n');
    
    // Test simple de requête
    console.log('👤 Test de requête utilisateur...');
    const userCount = await prisma.user.count();
    console.log(`✅ Nombre d'utilisateurs: ${userCount}\n`);
    
    // Test de recherche d'utilisateur spécifique
    console.log('🔍 Recherche utilisateur avec email: misoniahubert@gmail.com');
    const user = await prisma.user.findUnique({
      where: { email: 'misoniahubert@gmail.com' },
      select: { id: true, email: true, firstName: true, lastName: true }
    });
    
    if (user) {
      console.log('✅ Utilisateur trouvé:', user);
    } else {
      console.log('⚠️ Utilisateur non trouvé');
    }
    
    console.log('\n🎉 Test de base de données réussi!');
    
  } catch (error) {
    console.error('❌ Erreur de connexion base de données:', error);
    
    if (error instanceof Error) {
      console.error('Message d\'erreur:', error.message);
    }
  } finally {
    await prisma.$disconnect();
  }
}

testDatabaseConnection();