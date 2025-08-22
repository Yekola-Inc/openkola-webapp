// Types partagés pour l'application OpenKola

// ========================================
// TYPES DE BASE
// ========================================

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// ========================================
// TYPES D'AUTHENTIFICATION
// ========================================

export interface User extends BaseEntity {
  email: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  country?: string;
  city?: string;
  timezone?: string;
  languagesKnown: string[]; // Parsed from JSON string
  languagesLearning: string[]; // Parsed from JSON string
  emailVerified: boolean;
}

export enum UserRole {
  USER = 'USER',
  CREATOR = 'CREATOR',
  ADMIN = 'ADMIN',
}

export enum UserStatus {
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  BANNED = 'BANNED',
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  country?: string;
  city?: string;
  timezone?: string;
  languagesKnown?: string[];
  languagesLearning?: string[];
}

export interface VerifyOTPRequest {
  email: string;
  otpCode: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otpCode: string;
  newPassword: string;
}

// ========================================
// TYPES DE COURS
// ========================================

export interface Course extends BaseEntity {
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  type: CourseType;
  languageTaught: string;
  level: CourseLevel;
  region?: string;
  tags: string[]; // Parsed from JSON string
  coverImage?: string;
  thumbnail?: string;
  status: CourseStatus;
  isPublic: boolean;
  isFree: boolean;
  rating: number;
  totalRatings: number;
  enrollmentsCount: number;
  creatorId: string;
  creator: User;
  modules: Module[];
  previewLessons: string[]; // Parsed from JSON string
}

export enum CourseType {
  LANGUAGE = 'LANGUAGE',
  CULTURE = 'CULTURE',
  OTHER = 'OTHER',
}

export enum CourseLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
}

export enum CourseStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  UNPUBLISHED = 'UNPUBLISHED',
}

export interface Module extends BaseEntity {
  title: string;
  description?: string;
  order: number;
  courseId: string;
  course: Course;
  lessons: Lesson[];
}

export interface Lesson extends BaseEntity {
  title: string;
  description?: string;
  content: string;
  type: LessonType;
  order: number;
  videoUrl?: string;
  audioUrl?: string;
  duration?: number;
  moduleId: string;
  module: Module;
  resources: Resource[];
  quiz?: Quiz;
}

export enum LessonType {
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  TEXT = 'TEXT',
  INTERACTIVE = 'INTERACTIVE',
}

// ========================================
// TYPES DE RESSOURCES
// ========================================

export interface Resource extends BaseEntity {
  name: string;
  type: ResourceType;
  url: string;
  size?: number;
  mimeType?: string;
  lessonId: string;
  lesson: Lesson;
}

export enum ResourceType {
  PDF = 'PDF',
  IMAGE = 'IMAGE',
  AUDIO = 'AUDIO',
  VIDEO = 'VIDEO',
  DOCUMENT = 'DOCUMENT',
  LINK = 'LINK',
}

// ========================================
// TYPES DE QUIZ
// ========================================

export interface Quiz extends BaseEntity {
  title: string;
  description?: string;
  passScore?: number;
  lessonId: string;
  lesson: Lesson;
  questions: QuizQuestion[];
}

export interface QuizQuestion extends BaseEntity {
  question: string;
  type: QuestionType;
  options: string[]; // Parsed from JSON string
  correctAnswer: string;
  explanation?: string;
  quizId: string;
  quiz: Quiz;
}

export enum QuestionType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  TRUE_FALSE = 'TRUE_FALSE',
  TEXT = 'TEXT',
}

// ========================================
// TYPES D'APPRENTISSAGE
// ========================================

export interface Enrollment extends BaseEntity {
  userId: string;
  user: User;
  courseId: string;
  course: Course;
  startedAt: Date;
  completedAt?: Date;
  progress: number;
}

export interface LessonProgress extends BaseEntity {
  userId: string;
  user: User;
  lessonId: string;
  lesson: Lesson;
  isCompleted: boolean;
  completedAt?: Date;
  lastQuizScore?: number;
  quizAttempts: number;
}

// ========================================
// TYPES DE COMMUNAUTÉ
// ========================================

export interface Review extends BaseEntity {
  rating: number;
  comment?: string;
  userId: string;
  user: User;
  courseId: string;
  course: Course;
}

export interface Comment extends BaseEntity {
  content: string;
  isModerated: boolean;
  userId: string;
  user: User;
  courseId: string;
  course: Course;
  parentCommentId?: string;
  parentComment?: Comment;
  replies: Comment[];
}

// ========================================
// TYPES D'API
// ========================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SearchFilters {
  query?: string;
  type?: CourseType;
  language?: string;
  level?: CourseLevel;
  region?: string;
  tags?: string[];
  isFree?: boolean;
  sortBy?: 'recent' | 'rating' | 'popular';
  page?: number;
  limit?: number;
}
