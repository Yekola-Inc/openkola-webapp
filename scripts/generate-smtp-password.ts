#!/usr/bin/env tsx
import * as crypto from 'crypto';

// Script pour convertir AWS Secret Access Key en mot de passe SMTP pour SES
// Basé sur la documentation AWS: https://docs.aws.amazon.com/ses/latest/dg/smtp-credentials.html

function generateSMTPPassword(secretAccessKey: string, region: string = 'us-east-1'): string {
  const message = 'SendRawEmail';
  const versionInBytes = Buffer.from([0x04]);
  
  // Create la signature
  const signature = crypto.createHmac('sha256', secretAccessKey)
    .update(message)
    .digest();
  
  // Combiner version et signature
  const signatureAndVersion = Buffer.concat([versionInBytes, Buffer.from(signature)]);
  
  // Encoder en base64
  return signatureAndVersion.toString('base64');
}

// Utiliser la nouvelle clé secrète
const secretKey = 'qEmba/zUCqXojNJmZwPrvljuBrpvpYhgevT4DFVA';
const smtpPassword = generateSMTPPassword(secretKey);

console.log('🔐 Nouvelles credentials SMTP pour AWS SES:');
console.log('=====================================');
console.log('SMTP_USERNAME=AKIA5FTZC3CFHIKNPEF7');
console.log(`SMTP_PASSWORD=${smtpPassword}`);
console.log('=====================================');
console.log('\n📝 Mettez à jour votre fichier .env avec ces valeurs');