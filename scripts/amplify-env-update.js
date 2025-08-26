#!/usr/bin/env node

// Script pour mettre à jour toutes les variables d'environnement Amplify en une seule commande
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Charger les variables du fichier .env
dotenv.config();

const APP_ID = 'd3usl659fjay0m';
const BRANCH_NAME = 'staging';

console.log('🔐 Mise à jour des variables d\'environnement AWS Amplify...');
console.log(`📍 Application ID: ${APP_ID}`);
console.log(`🌿 Branche: ${BRANCH_NAME}\n`);

// Préparer toutes les variables d'environnement
const envVars = {
  // Base de données
  DATABASE_URL: process.env.DATABASE_URL,
  REDIS_URL: process.env.REDIS_URL,
  
  // JWT & Sécurité
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN,
  
  // Email (AWS SES)
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: process.env.SMTP_PORT,
  SMTP_SECURE: process.env.SMTP_SECURE,
  SMTP_USERNAME: process.env.SMTP_USERNAME,
  SMTP_PASSWORD: process.env.SMTP_PASSWORD,
  SMTP_FROM_EMAIL: process.env.SMTP_FROM_EMAIL,
  SMTP_FROM_NAME: process.env.SMTP_FROM_NAME,
  
  // Stockage S3
  S3_ENDPOINT: process.env.S3_ENDPOINT,
  S3_REGION: process.env.S3_REGION,
  S3_ACCESS_KEY_ID: process.env.S3_ACCESS_KEY_ID,
  S3_SECRET_ACCESS_KEY: process.env.S3_SECRET_ACCESS_KEY,
  S3_BUCKET: process.env.S3_BUCKET,
  S3_USE_PATH_STYLE: process.env.S3_USE_PATH_STYLE,
  
  // Application
  NODE_ENV: 'production',
  APP_URL: 'https://staging.openkola.com',
  NEXTAUTH_URL: 'https://staging.openkola.com',
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX_REQUESTS: process.env.RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_OTP_MAX_ATTEMPTS: process.env.RATE_LIMIT_OTP_MAX_ATTEMPTS,
  RATE_LIMIT_LOGIN_MAX_ATTEMPTS: process.env.RATE_LIMIT_LOGIN_MAX_ATTEMPTS,
};

// Filtrer les variables non définies
const definedEnvVars = Object.entries(envVars)
  .filter(([key, value]) => value !== undefined)
  .reduce((acc, [key, value]) => {
    acc[key] = value;
    return acc;
  }, {});

// Créer la chaîne de variables d'environnement pour AWS CLI
const envVarsString = Object.entries(definedEnvVars)
  .map(([key, value]) => `${key}=${value}`)
  .join(',');

console.log('🔧 Mise à jour de', Object.keys(definedEnvVars).length, 'variables d\'environnement...\n');

// Afficher les variables (masquées)
Object.keys(definedEnvVars).forEach(key => {
  const value = definedEnvVars[key];
  const maskedValue = key.includes('SECRET') || key.includes('PASSWORD') || key.includes('KEY') 
    ? '***MASKED***' 
    : value.substring(0, 20) + (value.length > 20 ? '...' : '');
  console.log(`  → ${key}: ${maskedValue}`);
});

console.log('\n📤 Envoi de la mise à jour vers AWS Amplify...');

try {
  // Commande AWS CLI pour mettre à jour la branche
  const command = `aws amplify update-branch --app-id "${APP_ID}" --branch-name "${BRANCH_NAME}" --environment-variables '${JSON.stringify(definedEnvVars)}' --no-cli-pager`;
  
  execSync(command, { stdio: 'inherit' });
  
  console.log('\n✅ Variables d\'environnement mises à jour avec succès!');
  
  // Vérifier les variables actuelles
  console.log('\n🔍 Vérification des variables actuelles...');
  const getCommand = `aws amplify get-branch --app-id "${APP_ID}" --branch-name "${BRANCH_NAME}" --query 'branch.environmentVariables' --output json`;
  const result = execSync(getCommand, { encoding: 'utf-8' });
  
  const currentVars = JSON.parse(result);
  console.log('\n📋 Variables configurées:');
  Object.keys(currentVars).forEach(key => {
    const value = currentVars[key];
    const maskedValue = key.includes('SECRET') || key.includes('PASSWORD') || key.includes('KEY') 
      ? '***MASKED***' 
      : value.substring(0, 20) + (value.length > 20 ? '...' : '');
    console.log(`  ✓ ${key}: ${maskedValue}`);
  });
  
  console.log('\n🚀 Pour déclencher un nouveau déploiement :');
  console.log(`   aws amplify start-job --app-id ${APP_ID} --branch-name ${BRANCH_NAME} --job-type RELEASE`);
  
} catch (error) {
  console.error('\n❌ Erreur lors de la mise à jour:', error.message);
  process.exit(1);
}