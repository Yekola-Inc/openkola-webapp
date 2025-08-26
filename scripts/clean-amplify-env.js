#!/usr/bin/env node

// Script pour nettoyer et réinitialiser les variables d'environnement Amplify
import { execSync } from 'child_process';
import dotenv from 'dotenv';

// Charger les variables du fichier .env
dotenv.config();

const APP_ID = 'd3usl659fjay0m';
const BRANCH_NAME = 'staging';

console.log('🧹 Nettoyage et réinitialisation des variables d\'environnement AWS Amplify...');
console.log(`📍 Application ID: ${APP_ID}`);
console.log(`🌿 Branche: ${BRANCH_NAME}\n`);

// Obtenir les variables actuelles
console.log('📋 Récupération des variables actuelles...');
try {
  const getCurrentCmd = `aws amplify get-branch --app-id "${APP_ID}" --branch-name "${BRANCH_NAME}" --query 'branch.environmentVariables' --output json`;
  const currentVarsJson = execSync(getCurrentCmd, { encoding: 'utf-8' });
  const currentVars = JSON.parse(currentVarsJson);
  
  console.log('Variables actuellement configurées:', Object.keys(currentVars).length);
  
  // Afficher les doublons potentiels (variables avec des noms similaires)
  const varNames = Object.keys(currentVars);
  const duplicates = [];
  
  varNames.forEach(name => {
    // Chercher des variables similaires (différence de casse, underscores, etc.)
    const similar = varNames.filter(v => 
      v !== name && (
        v.toLowerCase() === name.toLowerCase() ||
        v.replace(/_/g, '') === name.replace(/_/g, '')
      )
    );
    if (similar.length > 0) {
      duplicates.push({ name, similar });
    }
  });
  
  if (duplicates.length > 0) {
    console.log('\n⚠️  Doublons potentiels détectés:');
    duplicates.forEach(d => {
      console.log(`  - ${d.name} similaire à: ${d.similar.join(', ')}`);
    });
  }
  
} catch (error) {
  console.log('Aucune variable existante ou erreur:', error.message);
}

console.log('\n🔧 Configuration des variables propres...\n');

// Définir TOUTES les variables nécessaires (sans doublons)
const cleanEnvVars = {
  // Base de données
  DATABASE_URL: process.env.DATABASE_URL,
  REDIS_URL: process.env.REDIS_URL,
  
  // JWT & Sécurité
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '7d',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  
  // Email (AWS SES)
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: process.env.SMTP_PORT || '587',
  SMTP_SECURE: process.env.SMTP_SECURE || 'false',
  SMTP_USERNAME: process.env.SMTP_USERNAME,
  SMTP_PASSWORD: process.env.SMTP_PASSWORD,
  SMTP_FROM_EMAIL: process.env.SMTP_FROM_EMAIL,
  SMTP_FROM_NAME: process.env.SMTP_FROM_NAME,
  
  // Stockage S3 (pour production, utiliser les vraies valeurs S3)
  S3_ENDPOINT: 'https://s3.us-east-1.amazonaws.com', // Pour production
  S3_REGION: 'us-east-1',
  S3_ACCESS_KEY_ID: process.env.S3_ACCESS_KEY_ID || process.env.SMTP_USERNAME, // Réutiliser les creds AWS
  S3_SECRET_ACCESS_KEY: process.env.S3_SECRET_ACCESS_KEY || 'TO_BE_CONFIGURED',
  S3_BUCKET: 'openkola-uploads-staging',
  S3_USE_PATH_STYLE: 'false', // false pour AWS S3
  
  // Application
  NODE_ENV: 'production',
  APP_URL: 'https://staging.openkola.com',
  NEXTAUTH_URL: 'https://staging.openkola.com',
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS || '900000',
  RATE_LIMIT_MAX_REQUESTS: process.env.RATE_LIMIT_MAX_REQUESTS || '100',
  RATE_LIMIT_OTP_MAX_ATTEMPTS: process.env.RATE_LIMIT_OTP_MAX_ATTEMPTS || '3',
  RATE_LIMIT_LOGIN_MAX_ATTEMPTS: process.env.RATE_LIMIT_LOGIN_MAX_ATTEMPTS || '5',
};

// Filtrer les variables non définies
const definedVars = Object.entries(cleanEnvVars)
  .filter(([key, value]) => value && value !== 'undefined')
  .reduce((acc, [key, value]) => {
    acc[key] = value;
    return acc;
  }, {});

console.log('📝 Variables à configurer:');
Object.keys(definedVars).forEach(key => {
  const value = definedVars[key];
  const maskedValue = key.includes('SECRET') || key.includes('PASSWORD') || key.includes('KEY') 
    ? '***MASKED***' 
    : String(value).substring(0, 30) + (String(value).length > 30 ? '...' : '');
  console.log(`  → ${key}: ${maskedValue}`);
});

console.log('\n📤 Mise à jour d\'Amplify...');

try {
  // Mettre à jour avec les variables propres
  const updateCmd = `aws amplify update-branch --app-id "${APP_ID}" --branch-name "${BRANCH_NAME}" --environment-variables '${JSON.stringify(definedVars)}' --no-cli-pager`;
  
  execSync(updateCmd, { stdio: 'inherit' });
  
  console.log('\n✅ Variables d\'environnement nettoyées et mises à jour!');
  
  // Vérification finale
  console.log('\n🔍 Vérification finale...');
  const verifyCmd = `aws amplify get-branch --app-id "${APP_ID}" --branch-name "${BRANCH_NAME}" --query 'branch.environmentVariables' --output json`;
  const finalVars = JSON.parse(execSync(verifyCmd, { encoding: 'utf-8' }));
  
  console.log(`\n✨ Total: ${Object.keys(finalVars).length} variables configurées`);
  
  // Vérifier qu'il n'y a pas de variables manquantes
  const requiredVars = [
    'DATABASE_URL',
    'JWT_SECRET',
    'SMTP_HOST',
    'SMTP_USERNAME',
    'SMTP_PASSWORD',
    'NEXTAUTH_SECRET'
  ];
  
  const missingVars = requiredVars.filter(v => !finalVars[v]);
  if (missingVars.length > 0) {
    console.log('\n⚠️  Variables critiques manquantes:', missingVars.join(', '));
  } else {
    console.log('✅ Toutes les variables critiques sont présentes');
  }
  
} catch (error) {
  console.error('\n❌ Erreur:', error.message);
  process.exit(1);
}

console.log('\n🚀 Pour déclencher un nouveau déploiement:');
console.log(`   aws amplify start-job --app-id ${APP_ID} --branch-name ${BRANCH_NAME} --job-type RELEASE`);