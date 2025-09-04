import { NextRequest, NextResponse } from 'next/server';

interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests per window
  message?: string;
  skipSuccessfulRequests?: boolean;
}

// In-memory store for development (use Redis in production)
const requestCounts = new Map<string, { count: number; resetTime: number }>();

export function createRateLimit(config: RateLimitConfig) {
  const {
    windowMs,
    maxRequests,
    message = 'Too many requests, please try again later.',
    skipSuccessfulRequests = false,
  } = config;

  return async (request: NextRequest) => {
    // Get client identifier (IP address)
    const identifier = getClientIdentifier(request);
    const now = Date.now();
    
    // Clean up expired entries
    cleanupExpiredEntries(now);
    
    // Get or create request count for this identifier
    let requestData = requestCounts.get(identifier);
    
    if (!requestData || now > requestData.resetTime) {
      // Create new window
      requestData = {
        count: 1,
        resetTime: now + windowMs,
      };
      requestCounts.set(identifier, requestData);
      return null; // Allow request
    }
    
    // Check if limit exceeded
    if (requestData.count >= maxRequests) {
      return NextResponse.json(
        { 
          error: message,
          retryAfter: Math.ceil((requestData.resetTime - now) / 1000),
        },
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((requestData.resetTime - now) / 1000).toString(),
            'X-RateLimit-Limit': maxRequests.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': requestData.resetTime.toString(),
          },
        }
      );
    }
    
    // Increment counter
    requestData.count++;
    requestCounts.set(identifier, requestData);
    
    return null; // Allow request
  };
}

function getClientIdentifier(request: NextRequest): string {
  // Try to get real IP from headers (for production behind proxy)
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  if (realIp) {
    return realIp;
  }
  
  // Fallback to connection IP
  return (request as any).ip || 'unknown';
}

function cleanupExpiredEntries(now: number) {
  for (const [key, data] of Array.from(requestCounts.entries())) {
    if (now > data.resetTime) {
      requestCounts.delete(key);
    }
  }
}

// Predefined rate limiters
export const authRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5, // 5 attempts per 15 minutes
  message: 'Too many authentication attempts, please try again later.',
});

export const apiRateLimit = createRateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100, // 100 requests per minute
  message: 'API rate limit exceeded, please slow down.',
});

export const strictRateLimit = createRateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 10, // 10 requests per minute
  message: 'Rate limit exceeded for sensitive operations.',
});
