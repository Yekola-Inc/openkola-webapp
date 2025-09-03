// ===== OpenKola Language Coach Types =====

export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  
  // Coach-specific data
  coachResponse?: CoachResponse;
  isStreaming?: boolean;
  metadata?: {
    language?: string;
    level?: string;
    confidence?: number;
    responseTime?: number;
  };
}

export interface CoachResponse {
  say: string;
  quickReplies: string[];
  
  coachJSON: {
    language: 'lingala' | 'swahili' | 'yoruba' | 'luba-kasai';
    levelGuess: 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
    goal: string;
    explanation: string;
    examples: Array<{
      L1: string;
      L2: string;
      gloss: string;
    }>;
    grammar: {
      notes: string[];
    };
    exercises: {
      recognition: {
        question: string;
        choices: string[];
        answer: string;
      };
      production: {
        prompt: string;
        modelAnswer: string;
      };
    };
    pronunciation: {
      ipa: string[];
      audioHint: string;
    };
    orthography: {
      diacritics: boolean;
      asciiFallback: {
        enabled: boolean;
        examples: Array<{with: string; ascii: string}>;
      };
    };
    culturalNote: string;
    sources: Array<{id: string; term: string}>;
    uncertain: boolean;
  };

  stateDelta: {
    targetLanguage: string;
    preferences: {
      explainIn: 'en' | 'fr' | 'auto';
    };
    lastErrorFocus: string | null;
    nextSuggestedGoal: string;
    course: {
      courseId: string;
      lessonId: string;
      step: number;
      totalSteps: number;
      reachedObjective: boolean;
    };
  };
}

export interface CourseContext {
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  level: 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  objective: string;
  allowedLanguages: string[];
  vocab: string[];
  grammar: string[];
  step: number;
  totalSteps: number;
  ragRefs?: string[];
}

export interface LanguageCoachContext {
  userId: string;
  sessionId: string;
  courseContext?: CourseContext;
  ragContext?: string;
}

export interface LanguageCoachConfig {
  apiUrl: string;
  autoConnect: boolean;
  enableHistory: boolean;
  enableCourseMode: boolean;
  maxHistoryLength: number;
  reconnectAttempts: number;
  timeout: number;
}

export interface ConnectionStatus {
  isConnected: boolean;
  isConnecting: boolean;
  error?: string;
  sessionId?: string;
}

// ===== WebSocket Protocol Types =====

export interface WSMessage {
  type: 'user_message' | 'history_get' | 'history_clear' | 'course_set' | 'course_get' | 'course_clear';
  sessionId: string;
  message?: string;
  ragContext?: string;
  courseContext?: CourseContext;
}

export interface WSResponse {
  type: 'hello' | 'status' | 'assistant_message' | 'error' | 'history_snapshot' | 'course_set_ok' | 'course_snapshot' | 'history_cleared' | 'course_cleared';
  sessionId?: string;
  value?: string;
  data?: CoachResponse;
  error?: string;
  courseContext?: CourseContext;
}

// ===== Exercise Types =====

export interface Exercise {
  id: string;
  type: 'recognition' | 'production';
  question: string;
  choices?: string[];
  correctAnswer?: string;
  userAnswer?: string;
  isCompleted: boolean;
  isCorrect?: boolean;
  feedback?: string;
}

export interface ProgressData {
  currentLevel: string;
  targetLanguage: string;
  completedExercises: number;
  totalExercises: number;
  accuracy: number;
  streakDays: number;
  lastActivity: Date;
}

// Legacy types for backward compatibility
export interface ChatContext {
  userId: string;
  courseId?: string;
  conversationId?: string;
  sessionId?: string;
  metadata?: Record<string, any>;
}

export interface Conversation {
  id: string;
  title: string;
  lastMessage: string;
  lastMessageTime: Date;
  messageCount: number;
  context: ChatContext;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatConfig {
  maxMessages?: number;
  enableHistory?: boolean;
  enableTypingIndicator?: boolean;
  placeholder?: string;
  apiUrl?: string;
  theme?: 'auto' | 'light' | 'dark';
  welcomeMessage?: string;
  offlineMessage?: string;
}

// Legacy Message type for backward compatibility with existing pages
export interface Message {
  id: string;
  type: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  metadata?: {
    hasAudio?: boolean;
    audioData?: string;
    isVoiceResponse?: boolean;
    detectedUserLanguage?: string;
    learningLevel?: string;
    culturalContext?: {
      region: string;
    };
    audioQualityWarning?: {
      quality: string;
      feedback: string;
      suggestions: string[];
    };
    isWarning?: boolean;
    audioQuality?: string;
    isVoiceMessage?: boolean;
    audioBlob?: Blob;
    usage?: any;
    demo?: any;
    error?: boolean;
    source?: string;
    processed?: boolean;
  };
}