export type Role = 'user' | 'assistant';

export type ErrorAnalysis = {
  type: 'phonetic' | 'morphological' | 'syntactic' | 'lexical' | 'pragmatic';
  text: string;
  correction?: string;
  explanation?: string;
};

export type Exercise = {
  recognition?: {
    question: string;
    choices: string[];
    answer: string;
    explanation?: string;
  };
  production?: {
    prompt: string;
    modelAnswer: string;
    alternatives?: string[];
    scaffolding?: string;
  };
};

export type CoachJSON = {
  language: string;
  levelGuess: 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  confidence?: number;
  culturalNote?: string;
  errorAnalysis?: {
    detectedErrors: ErrorAnalysis[];
    severity: 'low' | 'medium' | 'high';
    correctionPriority?: string[];
  };
  exercises?: Exercise;
  pronunciation?: {
    tips?: string;
    commonMistakes?: string[];
  };
  examples?: Array<{
    L1: string;
    L2: string;
    gloss?: string;
    cultural_context?: string;
  }>;
};

export type LearningProgress = {
  detectedLevel?: string;
  confidence?: number;
  conceptsMastered?: string[];
  areasNeedingWork?: string[];
  suggestedFocus?: string;
  errorPattern?: {
    recurringErrors: string[];
    improvementAreas: string[];
  };
};

export type AssistantPayload = {
  say: string;
  quickReplies?: string[];
  coachJSON?: CoachJSON;
  stateDelta?: {
    targetLanguage?: string;
    preferences?: Record<string, any>;
    lastErrorFocus?: string | null;
    nextSuggestedGoal?: string;
    detectedLevel?: string;
    learningProgress?: LearningProgress;
    course?: {
      courseId: string;
      lessonId: string;
      step: number;
      totalSteps: number;
      reachedObjective: boolean;
    };
  };
};

export type Message = {
  id: string;
  role: Role;
  text: string;          // user text OR assistant 'say'
  payload?: AssistantPayload;
  createdAt: number;
  status?: 'sent' | 'pending' | 'error';
};

export type CourseContext = {
  courseId: string;
  title: string;
  targetLanguage: string;
  level: string;
  description: string;
  fullDescription?: string;
  tags?: string[];
  instructor: string;
  enrollmentCount: number;
  
  // Course structure
  modules?: Array<{
    id: string;
    title: string;
    description: string;
    order: number;
    duration?: string;
    lessons: Array<{
      id: string;
      title: string;
      description?: string;
      type: string;
      order: number;
      duration?: number;
      hasQuiz: boolean;
      hasResources: boolean;
      hasMediaFiles: boolean;
      resourcesCount?: number;
      mediaFilesCount?: number;
    }>;
  }>;
  totalModules?: number;
  totalLessons?: number;
  
  // Legacy fields for backward compatibility
  lessonId?: string;
  lessonTitle?: string;
  objective?: string;
  allowedLanguages?: string[];
  vocab?: string[];
  grammar?: string[];
  ragRefs?: string[];
  step?: number;
  totalSteps?: number;
};

export type Conversation = {
  id: string;
  title: string;
  createdAt: number;
  messages: Message[];
  courseContext?: CourseContext | null;
  isActive?: boolean;
};

export type WsStatus = 'idle' | 'connecting' | 'connected' | 'thinking' | 'error';