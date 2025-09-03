#!/usr/bin/env node

/**
 * Development HTTPS server setup
 * Generates self-signed certificates for local HTTPS development
 */

import { execSync } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const certsDir = join(process.cwd(), '.certs');

// Create certs directory if it doesn't exist
if (!existsSync(certsDir)) {
  mkdirSync(certsDir);
}

const keyPath = join(certsDir, 'localhost-key.pem');
const certPath = join(certsDir, 'localhost.pem');

// Generate self-signed certificate if it doesn't exist
if (!existsSync(keyPath) || !existsSync(certPath)) {
  console.log('🔐 Generating self-signed certificate for HTTPS development...');
  
  try {
    // Generate private key
    execSync(`openssl genrsa -out ${keyPath} 2048`, { stdio: 'inherit' });
    
    // Generate certificate
    execSync(`openssl req -new -x509 -key ${keyPath} -out ${certPath} -days 365 -subj "/C=US/ST=CA/L=SF/O=OpenKola/CN=localhost"`, { stdio: 'inherit' });
    
    console.log('✅ Certificate generated successfully!');
    console.log(`📁 Key: ${keyPath}`);
    console.log(`📁 Cert: ${certPath}`);
    console.log('');
    console.log('🚀 You can now run: npm run dev:https');
    console.log('🌐 Visit: https://localhost:3000');
    console.log('⚠️  You may need to accept the self-signed certificate in your browser');
    
  } catch (error) {
    console.error('❌ Error generating certificate:', error.message);
    console.log('💡 Make sure OpenSSL is installed on your system');
    process.exit(1);
  }
} else {
  console.log('✅ Certificate already exists');
  console.log('🚀 Run: npm run dev:https');
}
