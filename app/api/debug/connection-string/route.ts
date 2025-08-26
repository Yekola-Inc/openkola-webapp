import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const databaseUrl = process.env.DATABASE_URL;
    
    if (!databaseUrl) {
      return NextResponse.json({
        success: false,
        error: 'DATABASE_URL not found'
      }, { status: 500 });
    }

    // Parse the connection string to show details (masking password)
    const url = new URL(databaseUrl);
    
    return NextResponse.json({
      success: true,
      data: {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port,
        pathname: url.pathname,
        username: url.username,
        password: url.password ? '***MASKED***' : 'NO_PASSWORD',
        searchParams: Object.fromEntries(url.searchParams.entries()),
        fullUrl: databaseUrl.replace(url.password || '', '***MASKED***')
      }
    });
    
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}