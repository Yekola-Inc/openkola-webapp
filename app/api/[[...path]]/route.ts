import { NextRequest, NextResponse } from 'next/server';

/**
 * Legacy API redirect middleware
 * Redirects non-versioned API calls to v1 for backward compatibility
 */

const LEGACY_REDIRECT_PATHS = [
  'auth',
  'studio',
  'catalog',
  'learn',
  'learning',
  'user',
  'profile',
  'courses',
  'upload',
  'bookmarks',
  'notifications',
  'recommendations',
  'export',
  'health',
  'certificates',
  'admin',
  'debug',
  'openkola-ai',
];

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> }
) {
  const resolvedParams = await params;
  return handleRedirect(request, resolvedParams.path);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> }
) {
  const resolvedParams = await params;
  return handleRedirect(request, resolvedParams.path);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> }
) {
  const resolvedParams = await params;
  return handleRedirect(request, resolvedParams.path);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> }
) {
  const resolvedParams = await params;
  return handleRedirect(request, resolvedParams.path);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> }
) {
  const resolvedParams = await params;
  return handleRedirect(request, resolvedParams.path);
}

function handleRedirect(request: NextRequest, path?: string[]) {
  if (!path || path.length === 0) {
    return NextResponse.json(
      {
        message: 'OpenKola API',
        version: 'v1',
        documentation: '/api/v1/docs',
        health: '/api/v1/health',
      },
      { status: 200 }
    );
  }

  const firstSegment = path[0];
  
  // Check if it's already versioned
  if (firstSegment.startsWith('v')) {
    return NextResponse.json(
      { error: 'Not found' },
      { status: 404 }
    );
  }
  
  // Check if it's a legacy path that needs redirection
  if (LEGACY_REDIRECT_PATHS.includes(firstSegment)) {
    const newPath = `/api/v1/${path.join('/')}`;
    const url = new URL(newPath, request.url);
    url.search = request.nextUrl.search;
    
    // Return 301 permanent redirect
    return NextResponse.redirect(url, 301);
  }
  
  return NextResponse.json(
    { error: 'Not found' },
    { status: 404 }
  );
}