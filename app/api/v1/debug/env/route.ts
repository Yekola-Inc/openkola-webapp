import { NextResponse } from 'next/server';

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: {
        NODE_ENV: process.env.NODE_ENV,
        DATABASE_URL: process.env.DATABASE_URL ? '***CONNECTION_STRING_PRESENT***' : 'MISSING',
        SMTP_HOST: process.env.SMTP_HOST || 'MISSING',
        SMTP_USERNAME: process.env.SMTP_USERNAME || 'MISSING',
        // Check if all required env vars are present
        envVarsPresent: {
          DATABASE_URL: !!process.env.DATABASE_URL,
          SMTP_HOST: !!process.env.SMTP_HOST,
          SMTP_USERNAME: !!process.env.SMTP_USERNAME,
          SMTP_PASSWORD: !!process.env.SMTP_PASSWORD,
          JWT_SECRET: !!process.env.JWT_SECRET,
        }
      }
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}