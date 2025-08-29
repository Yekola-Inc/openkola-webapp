// Environment variables configuration
export const env = {
  // Database
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/openkola_dev",
  REDIS_URL: process.env.REDIS_URL || "redis://localhost:6379",
  
  // JWT & Security
  JWT_SECRET: process.env.JWT_SECRET || "your-super-secret-jwt-key-here-change-in-production",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "your-super-secret-refresh-key-here-change-in-production",
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || "7d",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
  
  // Email (AWS SES)
  SMTP_HOST: process.env.SMTP_HOST || "email-smtp.us-east-1.amazonaws.com",
  SMTP_PORT: parseInt(process.env.SMTP_PORT || "587"),
  SMTP_SECURE: process.env.SMTP_SECURE || "true",
  SMTP_USERNAME: process.env.SMTP_USERNAME || "your-ses-username",
  SMTP_PASSWORD: process.env.SMTP_PASSWORD || "your-ses-password",
  SMTP_FROM_EMAIL: process.env.SMTP_FROM_EMAIL || "noreply@openkola.com",
  SMTP_FROM_NAME: process.env.SMTP_FROM_NAME || "OpenKola",
  
  // AWS S3 (To configure later)
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID || "your-access-key",
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY || "your-secret-key",
  AWS_REGION: process.env.AWS_REGION || "eu-west-1",
  AWS_S3_BUCKET: process.env.AWS_S3_BUCKET || "openkola-uploads",
  
  // Environnement
  NODE_ENV: process.env.NODE_ENV || "development",
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET || "your-nextauth-secret-here",
  NEXTAUTH_URL: process.env.NEXTAUTH_URL || (process.env.NODE_ENV === 'production' ? 'https://openkola.org' : 'http://localhost:3000'),
  
  // Rate limiting
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000"), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || "100"), // 100 requests per window
} as const;

// Critical variables validation
export function validateEnv() {
  const required = [
    'JWT_SECRET',
    'JWT_REFRESH_SECRET',
    'DATABASE_URL',
  ];
  
  for (const key of required) {
    if (!process.env[key]) {
      console.warn(`⚠️  Missing environment variable: ${key}`);
    }
  }
  
  if (env.NODE_ENV === 'production') {
    if (env.JWT_SECRET === 'your-super-secret-jwt-key-here-change-in-production') {
      throw new Error('JWT_SECRET must be changed in production');
    }
    if (env.JWT_REFRESH_SECRET === 'your-super-secret-refresh-key-here-change-in-production') {
      throw new Error('JWT_REFRESH_SECRET must be changed in production');
    }
  }
}
