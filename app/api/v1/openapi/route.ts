import { NextRequest, NextResponse } from 'next/server';
import { generateOpenApiSpec } from '@/lib/api-spec';

/**
 * OpenAPI Specification Endpoint
 * Returns the OpenAPI 3.0 specification in JSON format
 */

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const openApiSpec = generateOpenApiSpec(url.origin);
  
  return NextResponse.json(openApiSpec, {
    headers: {
      'Cache-Control': 'public, max-age=3600',
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
  });
}