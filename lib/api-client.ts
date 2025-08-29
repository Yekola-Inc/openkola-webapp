/**
 * API Client Utilities
 * Centralized API client for making versioned API calls
 */

import { API_ENDPOINTS, buildApiUrl } from './api-config';

interface ApiRequestOptions extends RequestInit {
  params?: Record<string, any>;
  token?: string;
}

class ApiClient {
  private baseHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  /**
   * Generic API request method
   */
  private async request<T = any>(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<T> {
    const { params, token, headers, ...fetchOptions } = options;
    
    const url = buildApiUrl(endpoint, params);
    
    const finalHeaders: Record<string, string> = {
      ...this.baseHeaders,
      ...headers,
    } as Record<string, string>;
    
    if (token) {
      finalHeaders['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(url, {
      ...fetchOptions,
      headers: finalHeaders,
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }
    
    return response.json();
  }

  // Auth methods
  auth = {
    login: (data: { email: string; password: string }) =>
      this.request(API_ENDPOINTS.auth.login, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    
    register: (data: any) =>
      this.request(API_ENDPOINTS.auth.register, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    
    logout: () =>
      this.request(API_ENDPOINTS.auth.logout, {
        method: 'POST',
      }),
    
    me: () =>
      this.request(API_ENDPOINTS.auth.me),
    
    verify: (data: any) =>
      this.request(API_ENDPOINTS.auth.verify, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    
    verifyOtp: (data: any) =>
      this.request(API_ENDPOINTS.auth.verifyOtp, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    
    forgotPassword: (data: { email: string }) =>
      this.request(API_ENDPOINTS.auth.forgotPassword, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    
    resetPassword: (data: any) =>
      this.request(API_ENDPOINTS.auth.resetPassword, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    
    resendOtp: (data: { email: string }) =>
      this.request(API_ENDPOINTS.auth.resendOtp, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  };

  // Studio methods
  studio = {
    getCourses: (params?: any) =>
      this.request(API_ENDPOINTS.studio.courses, { params }),
    
    getCourse: (id: string) =>
      this.request(API_ENDPOINTS.studio.courseById(id)),
    
    createCourse: (data: any) =>
      this.request(API_ENDPOINTS.studio.courses, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    
    updateCourse: (id: string, data: any) =>
      this.request(API_ENDPOINTS.studio.courseById(id), {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    
    deleteCourse: (id: string) =>
      this.request(API_ENDPOINTS.studio.courseById(id), {
        method: 'DELETE',
      }),
    
    publishCourse: (id: string) =>
      this.request(API_ENDPOINTS.studio.publishCourse(id), {
        method: 'POST',
      }),
    
    getStats: () =>
      this.request(API_ENDPOINTS.studio.stats),
    
    getDashboard: () =>
      this.request(API_ENDPOINTS.studio.dashboard),
    
    getAnalytics: () =>
      this.request(API_ENDPOINTS.studio.analytics),
    
    getModules: (params?: any) =>
      this.request(API_ENDPOINTS.studio.modules, { params }),
    
    getLessons: (params?: any) =>
      this.request(API_ENDPOINTS.studio.lessons, { params }),
  };

  // Catalog methods
  catalog = {
    search: (params: any) =>
      this.request(API_ENDPOINTS.catalog.search, { params }),
    
    getPopular: () =>
      this.request(API_ENDPOINTS.catalog.popular),
    
    getCourse: (id: string) =>
      this.request(API_ENDPOINTS.catalog.courseById(id)),
  };

  // Learning methods
  learn = {
    getCourse: (id: string) =>
      this.request(API_ENDPOINTS.learn.course(id)),
    
    getCourseProgress: (id: string) =>
      this.request(API_ENDPOINTS.learn.courseProgress(id)),
    
    getLesson: (id: string) =>
      this.request(API_ENDPOINTS.learn.lesson(id)),
    
    updateLessonProgress: (id: string, data: any) =>
      this.request(API_ENDPOINTS.learn.lessonProgress(id), {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    
    submitQuiz: (id: string, data: any) =>
      this.request(API_ENDPOINTS.learn.quiz(id), {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  };

  // User methods
  user = {
    getStats: () =>
      this.request(API_ENDPOINTS.user.stats),
    
    getCertificates: () =>
      this.request(API_ENDPOINTS.user.certificates),
    
    getEnrolledCourses: () =>
      this.request(API_ENDPOINTS.user.enrolledCourses),
  };

  // Profile methods
  profile = {
    update: (data: any) =>
      this.request(API_ENDPOINTS.profile.update, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    
    activateCreator: () =>
      this.request(API_ENDPOINTS.profile.activateCreator, {
        method: 'POST',
      }),
    
    deactivateCreator: () =>
      this.request(API_ENDPOINTS.profile.deactivateCreator, {
        method: 'POST',
      }),
  };

  // Course methods
  courses = {
    enroll: (id: string) =>
      this.request(API_ENDPOINTS.courses.enroll(id), {
        method: 'POST',
      }),
    
    getCertificate: (id: string) =>
      this.request(API_ENDPOINTS.courses.certificate(id), {
        method: 'POST',
      }),
    
    getReviews: (id: string) =>
      this.request(API_ENDPOINTS.courses.reviews(id)),
    
    addReview: (id: string, data: any) =>
      this.request(API_ENDPOINTS.courses.reviews(id), {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  };

  // Upload methods
  upload = {
    image: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      return fetch(API_ENDPOINTS.upload.image, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      }).then(res => res.json());
    },
    
    media: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      return fetch(API_ENDPOINTS.upload.media, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      }).then(res => res.json());
    },
    
    getMedia: (id: string) =>
      this.request(API_ENDPOINTS.upload.mediaFile(id)),
    
    deleteMedia: (id: string) =>
      this.request(API_ENDPOINTS.upload.mediaFile(id), {
        method: 'DELETE',
      }),
  };

  // Bookmark methods
  bookmarks = {
    getAll: () =>
      this.request(API_ENDPOINTS.bookmarks.list),
    
    toggle: (courseId: string) =>
      this.request(API_ENDPOINTS.bookmarks.toggle(courseId), {
        method: 'POST',
      }),
  };

  // Notification methods
  notifications = {
    getAll: () =>
      this.request(API_ENDPOINTS.notifications.list),
    
    getStream: () =>
      API_ENDPOINTS.notifications.stream, // Return URL for SSE
  };

  // Other methods
  getRecommendations = () =>
    this.request(API_ENDPOINTS.recommendations);
  
  exportData = (params: any) =>
    this.request(API_ENDPOINTS.export, { params });
  
  checkHealth = () =>
    this.request(API_ENDPOINTS.health);
  
  // AI methods
  ai = {
    chat: (data: { message: string; context?: any }) =>
      this.request(API_ENDPOINTS.ai.chat, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  };
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export for use in components
export default apiClient;