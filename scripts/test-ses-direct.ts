#!/usr/bin/env tsx
import * as dotenv from 'dotenv';
import AWS from '@aws-sdk/client-ses';

// Charger les variables d'environnement
dotenv.config();

async function testSESDirect() {
  const ses = new AWS.SES({
    region: 'us-east-1',
    credentials: {
      accessKeyId: 'AKIA5FTZC3CFAJO2TOX5',
      secretAccessKey: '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'
    }
  });

  try {
    console.log('🧪 Test d\'envoi direct via AWS SDK...\n');
    
    const params = {
      Source: 'noreply@openkola.com',
      Destination: {
        ToAddresses: ['hubert@yekola.app']
      },
      Message: {
        Subject: {
          Data: 'Test Email - OpenKola Platform',
          Charset: 'UTF-8'
        },
        Body: {
          Text: {
            Data: 'Ceci est un email de test envoyé depuis OpenKola Platform via AWS SDK.',
            Charset: 'UTF-8'
          },
          Html: {
            Data: `
              <html>
                <body>
                  <h1>Test Email</h1>
                  <p>Ceci est un email de test envoyé depuis OpenKola Platform via AWS SDK.</p>
                  <p>Si vous recevez cet email, l'intégration AWS SES fonctionne!</p>
                  <p>Date: ${new Date().toLocaleString()}</p>
                </body>
              </html>
            `,
            Charset: 'UTF-8'
          }
        }
      }
    };

    const result = await ses.sendEmail(params);
    console.log('✅ Email envoyé avec succès!');
    console.log('Message ID:', result.MessageId);
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

testSESDirect();