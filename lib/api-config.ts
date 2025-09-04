/**
 * API Configuration
 * Centralized configuration for API versioning and endpoints
 */

export const API_VERSION = 'v1';
export const API_BASE_PATH = `/api/v1/${API_VERSION}`;

// API Version Information
export const API_VERSIONS = {
  v1: {
    version: '1.0.0',
    status: 'stable',
    deprecated: false,
    releaseDate: '2024-08-01',
    endOfLife: null,
  },
  // Future versions can be added here
  // v2: {
  //   version: '2.0.0',
  //   status: 'beta',
  //   deprecated: false,
  //   releaseDate: '2025-01-01',
  //   endOfLife: null,
  // }
} as const;

// API Endpoints Configuration
export const API_ENDPOINTS = {
  // Auth endpoints
  auth: {
    login: `${API_BASE_PATH}/auth/login`,
    register: `${API_BASE_PATH}/auth/register`,
    logout: `${API_BASE_PATH}/auth/logout`,
    me: `${API_BASE_PATH}/auth/me`,
    verify: `${API_BASE_PATH}/auth/verify`,
    verifyOtp: `${API_BASE_PATH}/auth/verify-otp`,
    forgotPassword: `${API_BASE_PATH}/auth/forgot-password`,
    resetPassword: `${API_BASE_PATH}/auth/reset-password`,
    resendOtp: `${API_BASE_PATH}/auth/resend-otp`,
  },
  
  // Studio endpoints
  studio: {
    courses: `${API_BASE_PATH}/studio/courses`,
    courseById: (id: string) => `${API_BASE_PATH}/studio/courses/${id}`,
    publishCourse: (id: string) => `${API_BASE_PATH}/studio/courses/${id}/publish`,
    stats: `${API_BASE_PATH}/studio/stats`,
    dashboard: `${API_BASE_PATH}/studio/dashboard`,
    analytics: `${API_BASE_PATH}/studio/analytics`,
    modules: `${API_BASE_PATH}/studio/modules`,
    lessons: `${API_BASE_PATH}/studio/lessons`,
  },
  
  // Catalog endpoints
  catalog: {
    search: `${API_BASE_PATH}/catalog/search`,
    popular: `${API_BASE_PATH}/catalog/popular`,
    courseById: (id: string) => `${API_BASE_PATH}/catalog/courses/${id}`,
  },
  
  // Learning endpoints
  learn: {
    course: (id: string) => `${API_BASE_PATH}/learn/courses/${id}`,
    courseProgress: (id: string) => `${API_BASE_PATH}/learn/courses/${id}/progress`,
    lesson: (id: string) => `${API_BASE_PATH}/learn/lessons/${id}`,
    lessonProgress: (id: string) => `${API_BASE_PATH}/learn/lessons/${id}/progress`,
    quiz: (id: string) => `${API_BASE_PATH}/learn/lessons/${id}/quiz`,
  },
  
  // User endpoints
  user: {
    stats: `${API_BASE_PATH}/user/stats`,
    certificates: `${API_BASE_PATH}/user/certificates`,
    enrolledCourses: `${API_BASE_PATH}/user/enrolled-courses`,
  },
  
  // Profile endpoints
  profile: {
    update: `${API_BASE_PATH}/profile/update`,
    activateCreator: `${API_BASE_PATH}/profile/activate-creator`,
    deactivateCreator: `${API_BASE_PATH}/profile/deactivate-creator`,
  },
  
  // Course endpoints
  courses: {
    enroll: (id: string) => `${API_BASE_PATH}/courses/${id}/enroll`,
    certificate: (id: string) => `${API_BASE_PATH}/courses/${id}/certificate`,
    reviews: (id: string) => `${API_BASE_PATH}/courses/${id}/reviews`,
  },
  
  // Upload endpoints
  upload: {
    image: `${API_BASE_PATH}/upload/image`,
    media: `${API_BASE_PATH}/upload/media`,
    mediaFile: (id: string) => `${API_BASE_PATH}/upload/media/${id}`,
  },
  
  // Other endpoints
  bookmarks: {
    list: `${API_BASE_PATH}/bookmarks`,
    toggle: (id: string) => `${API_BASE_PATH}/bookmarks/${id}`,
  },
  notifications: {
    list: `${API_BASE_PATH}/notifications`,
    stream: `${API_BASE_PATH}/notifications/stream`,
  },
  recommendations: `${API_BASE_PATH}/recommendations`,
  export: `${API_BASE_PATH}/export`,
  health: `${API_BASE_PATH}/health`,
  ai: {
    chat: `${API_BASE_PATH}/openkola-ai/chat`,
  },
  
  // Documentation endpoints
  docs: {
    interactive: `${API_BASE_PATH}/docs`,
    openapi: `${API_BASE_PATH}/openapi`,
    json: `${API_BASE_PATH}/docs?format=json`,
  },
} as const;

// Helper function to construct API URL with query parameters
export function buildApiUrl(endpoint: string, params?: Record<string, any>): string {
  if (!params) return endpoint;
  
  const queryString = new URLSearchParams(params).toString();
  return queryString ? `${endpoint}?${queryString}` : endpoint;
}

// Helper function to get API version from request headers
export function getApiVersion(headers: Headers): string {
  return headers.get('X-API-Version') || API_VERSION;
}

// Helper function to check if API version is supported
export function isVersionSupported(version: string): boolean {
  return version in API_VERSIONS && !API_VERSIONS[version as keyof typeof API_VERSIONS].deprecated;
}