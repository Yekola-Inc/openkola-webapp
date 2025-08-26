#!/usr/bin/env tsx
import * as dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

async function debugSMTP() {
  console.log('🔍 DEBUG SMTP Connection\n');
  console.log('Environment variables:');
  console.log('  SMTP_HOST:', process.env.SMTP_HOST);
  console.log('  SMTP_PORT:', process.env.SMTP_PORT);
  console.log('  SMTP_USERNAME:', process.env.SMTP_USERNAME);
  console.log('  SMTP_PASSWORD:', process.env.SMTP_PASSWORD ? '***' + process.env.SMTP_PASSWORD.slice(-4) : 'NOT SET');
  console.log('\n');

  // Test avec différentes configurations
  const configs = [
    {
      name: 'Port 587 STARTTLS',
      host: 'email-smtp.us-east-1.amazonaws.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USERNAME,
        pass: process.env.SMTP_PASSWORD
      },
      tls: {
        rejectUnauthorized: false
      },
      debug: true,
      logger: true
    },
    {
      name: 'Port 465 SSL/TLS',
      host: 'email-smtp.us-east-1.amazonaws.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USERNAME,
        pass: process.env.SMTP_PASSWORD
      },
      tls: {
        rejectUnauthorized: false
      },
      debug: true,
      logger: true
    },
    {
      name: 'Port 25 Plain',
      host: 'email-smtp.us-east-1.amazonaws.com',
      port: 25,
      secure: false,
      auth: {
        user: process.env.SMTP_USERNAME,
        pass: process.env.SMTP_PASSWORD
      },
      tls: {
        rejectUnauthorized: false
      },
      debug: true,
      logger: true
    }
  ];

  for (const config of configs) {
    console.log(`\n🧪 Testing: ${config.name}`);
    console.log('=' .repeat(50));
    
    try {
      const transporter = nodemailer.createTransport(config as any);
      
      // Verify connection
      await transporter.verify();
      console.log(`✅ ${config.name}: Connection successful!`);
      
      // Try to send test email
      const info = await transporter.sendMail({
        from: 'noreply@openkola.com',
        to: 'hubert@yekola.app',
        subject: `Test from ${config.name}`,
        text: `This is a test email sent via ${config.name}`,
        html: `<p>This is a test email sent via <strong>${config.name}</strong></p>`
      });
      
      console.log(`✅ Email sent! Message ID: ${info.messageId}`);
      break; // Stop if successful
      
    } catch (error: any) {
      console.log(`❌ ${config.name} failed:`);
      console.log(`   Error: ${error.message}`);
      if (error.response) {
        console.log(`   Response: ${error.response}`);
      }
    }
  }
}

debugSMTP().catch(console.error);