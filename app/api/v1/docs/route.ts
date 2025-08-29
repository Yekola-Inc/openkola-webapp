import { NextResponse } from 'next/server';
import { API_VERSIONS } from '@/lib/api-config';

/**
 * API Documentation Endpoint
 * Provides information about available API versions and endpoints
 */

export async function GET() {
  const documentation = {
    name: 'OpenKola Platform API',
    description: 'RESTful API for the OpenKola learning platform',
    currentVersion: 'v1',
    versions: API_VERSIONS,
    baseUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    authentication: {
      type: 'JWT',
      description: 'Most endpoints require authentication via JWT token in cookies or Authorization header',
      endpoints: {
        login: '/api/v1/auth/login',
        register: '/api/v1/auth/register',
        refresh: '/api/v1/auth/refresh',
      }
    },
    rateLimiting: {
      enabled: true,
      requests: '100 requests per minute',
      headers: {
        'X-RateLimit-Limit': 'Request limit per minute',
        'X-RateLimit-Remaining': 'Remaining requests',
        'X-RateLimit-Reset': 'Time when limit resets',
      }
    },
    endpoints: {
      auth: {
        description: 'Authentication and user management',
        endpoints: [
          { method: 'POST', path: '/api/v1/auth/login', description: 'User login' },
          { method: 'POST', path: '/api/v1/auth/register', description: 'User registration' },
          { method: 'POST', path: '/api/v1/auth/logout', description: 'User logout' },
          { method: 'GET', path: '/api/v1/auth/me', description: 'Get current user' },
          { method: 'POST', path: '/api/v1/auth/verify', description: 'Verify email' },
          { method: 'POST', path: '/api/v1/auth/verify-otp', description: 'Verify OTP code' },
          { method: 'POST', path: '/api/v1/auth/forgot-password', description: 'Request password reset' },
          { method: 'POST', path: '/api/v1/auth/reset-password', description: 'Reset password' },
          { method: 'POST', path: '/api/v1/auth/resend-otp', description: 'Resend OTP code' },
        ]
      },
      studio: {
        description: 'Content creation and management',
        endpoints: [
          { method: 'GET', path: '/api/v1/studio/courses', description: 'List creator courses' },
          { method: 'POST', path: '/api/v1/studio/courses', description: 'Create new course' },
          { method: 'GET', path: '/api/v1/studio/courses/:id', description: 'Get course details' },
          { method: 'PUT', path: '/api/v1/studio/courses/:id', description: 'Update course' },
          { method: 'DELETE', path: '/api/v1/studio/courses/:id', description: 'Delete course' },
          { method: 'POST', path: '/api/v1/studio/courses/:id/publish', description: 'Publish course' },
          { method: 'GET', path: '/api/v1/studio/stats', description: 'Get creator statistics' },
          { method: 'GET', path: '/api/v1/studio/analytics', description: 'Get analytics data' },
        ]
      },
      catalog: {
        description: 'Course discovery and browsing',
        endpoints: [
          { method: 'GET', path: '/api/v1/catalog/search', description: 'Search courses' },
          { method: 'GET', path: '/api/v1/catalog/popular', description: 'Get popular courses' },
          { method: 'GET', path: '/api/v1/catalog/courses/:id', description: 'Get course details' },
        ]
      },
      learning: {
        description: 'Learning progress and content delivery',
        endpoints: [
          { method: 'GET', path: '/api/v1/learn/courses/:id', description: 'Get learning course data' },
          { method: 'GET', path: '/api/v1/learn/courses/:id/progress', description: 'Get course progress' },
          { method: 'GET', path: '/api/v1/learn/lessons/:id', description: 'Get lesson content' },
          { method: 'POST', path: '/api/v1/learn/lessons/:id/progress', description: 'Update lesson progress' },
          { method: 'POST', path: '/api/v1/learn/lessons/:id/quiz', description: 'Submit quiz answers' },
        ]
      },
      user: {
        description: 'User profile and statistics',
        endpoints: [
          { method: 'GET', path: '/api/v1/user/stats', description: 'Get user statistics' },
          { method: 'GET', path: '/api/v1/user/certificates', description: 'Get user certificates' },
          { method: 'GET', path: '/api/v1/user/enrolled-courses', description: 'Get enrolled courses' },
        ]
      },
      upload: {
        description: 'File upload and media management',
        endpoints: [
          { method: 'POST', path: '/api/v1/upload/image', description: 'Upload image' },
          { method: 'POST', path: '/api/v1/upload/media', description: 'Upload media file' },
          { method: 'GET', path: '/api/v1/upload/media/:id', description: 'Get media file' },
          { method: 'DELETE', path: '/api/v1/upload/media/:id', description: 'Delete media file' },
        ]
      },
      notifications: {
        description: 'Real-time notifications',
        endpoints: [
          { method: 'GET', path: '/api/v1/notifications', description: 'Get notifications' },
          { method: 'GET', path: '/api/v1/notifications/stream', description: 'SSE notification stream' },
        ]
      },
      ai: {
        description: 'AI-powered features',
        endpoints: [
          { method: 'POST', path: '/api/v1/openkola-ai/chat', description: 'Chat with AI assistant' },
        ]
      }
    },
    errorCodes: {
      400: 'Bad Request - Invalid parameters',
      401: 'Unauthorized - Authentication required',
      403: 'Forbidden - Insufficient permissions',
      404: 'Not Found - Resource does not exist',
      409: 'Conflict - Resource already exists',
      422: 'Unprocessable Entity - Validation failed',
      429: 'Too Many Requests - Rate limit exceeded',
      500: 'Internal Server Error',
      503: 'Service Unavailable',
    },
    migration: {
      note: 'Legacy endpoints without version prefix will redirect to v1 with HTTP 301',
      deprecation: 'Check X-API-Deprecated header for deprecation notices',
    },
    contact: {
      email: 'api@openkola.com',
      documentation: 'https://docs.openkola.com/api',
      github: 'https://github.com/openkola/platform',
    }
  };

  return NextResponse.json(documentation, {
    headers: {
      'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
    }
  });
}