import { NextRequest, NextResponse } from 'next/server';
import { generateOpenApiSpec } from '@/lib/api-spec';

/**
 * API Documentation Endpoint with Scalar Integration
 * Provides interactive API documentation using Scalar
 */

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const format = url.searchParams.get('format');
  
  // Generate OpenAPI spec with correct base URL
  const openApiSpec = generateOpenApiSpec(url.origin);
  
  // If requesting JSON format, return the OpenAPI spec
  if (format === 'json' || request.headers.get('accept')?.includes('application/json')) {
    return NextResponse.json(openApiSpec, {
      headers: {
        'Cache-Control': 'public, max-age=3600',
        'Content-Type': 'application/json',
      }
    });
  }
  
  // Custom CSS for Scalar
  const customCss = `
    .scalar-app {
      --scalar-color-1: #1a1a1a;
      --scalar-color-2: #f8f9fa;
      --scalar-color-3: #e9ecef;
      --scalar-border-color: #e9ecef;
      --scalar-background-1: #ffffff;
      --scalar-background-2: #f8f9fa;
      --scalar-background-3: #ffffff;
      --scalar-text-1: #1a1a1a;
      --scalar-text-2: #4a4a4a;
      --scalar-text-3: #6a6a6a;
      --scalar-radius: 8px;
      --scalar-font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    
    .scalar-card {
      background: #ffffff;
      border: 1px solid #e9ecef;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    
    .scalar-button--primary {
      background: #000000;
      border-color: #000000;
      color: #ffffff;
    }
    
    .scalar-button--primary:hover {
      background: #333333;
      border-color: #333333;
      color: #ffffff;
    }
    
    .scalar-sidebar {
      background: #f8f9fa;
      border-right: 1px solid #e9ecef;
    }
    
    .scalar-sidebar * {
      color: #1a1a1a !important;
    }
    
    .scalar-content {
      background: #ffffff;
    }
    
    .scalar-content * {
      color: #1a1a1a !important;
    }
    
    .scalar-method {
      color: #1a1a1a !important;
      font-weight: 600;
    }
    
    .scalar-endpoint-title, .scalar-endpoint-title * {
      color: #1a1a1a !important;
    }
    
    .scalar-description, .scalar-description * {
      color: #4a4a4a !important;
    }
    
    .scalar-parameter {
      background: #f8f9fa;
      border: 1px solid #e9ecef;
    }
    
    .scalar-parameter * {
      color: #1a1a1a !important;
    }
    
    .scalar-schema, .scalar-schema * {
      background: #f8f9fa;
      color: #1a1a1a !important;
    }
    
    h1, h1 *, h2, h2 *, h3, h3 *, h4, h4 *, h5, h5 *, h6, h6 * {
      color: #1a1a1a !important;
    }
    
    p, p *, span, span *, div:not(.scalar-button), div:not(.scalar-button) * {
      color: #1a1a1a !important;
    }
    
    code, pre {
      background: #f8f9fa !important;
      color: #1a1a1a !important;
      border: 1px solid #e9ecef;
    }
    
    .scalar-request-item, .scalar-response-item {
      background: #ffffff !important;
      border: 1px solid #e9ecef;
    }
    
    .scalar-request-item *, .scalar-response-item * {
      color: #1a1a1a !important;
    }
  `;

  const configuration = {
    theme: 'default',
    layout: 'modern',
    showSidebar: true,
    hideDownloadButton: false,
    hideTestRequestButton: false,
    isEditable: false,
    spec: {
      url: '/api/v1/docs?format=json'
    },
    customCss: customCss
  };

  // Return interactive Scalar documentation
  const scalarHtml = `<!DOCTYPE html>
<html>
<head>
  <title>OpenKola Platform API Documentation</title>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link href='https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css' rel='stylesheet'>
  <style>
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
  </style>
</head>
<body>
  <script
    id="api-reference"
    data-url="/api/v1/docs?format=json"
    data-configuration='${JSON.stringify(configuration)}'
  ></script>
  <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference@latest"></script>
</body>
</html>`;

  return new NextResponse(scalarHtml, {
    headers: {
      'Content-Type': 'text/html',
      'Cache-Control': 'public, max-age=3600',
    }
  });
}