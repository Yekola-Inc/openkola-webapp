"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import LanguageCoachClient from '@/lib/services/language-coach-client';
import {
  CoachMessage,
  CoachResponse,
  CourseContext,
  LanguageCoachContext,
  LanguageCoachConfig,
  ConnectionStatus,
  Exercise,
  ProgressData
} from '@/shared/components/openkola-ai/types';

interface UseLanguageCoachOptions {
  userId: string;
  sessionId?: string;
  config?: Partial<LanguageCoachConfig>;
  autoConnect?: boolean;
}

interface UseLanguageCoachReturn {
  // Connection
  isConnected: boolean;
  isConnecting: boolean;
  connectionError: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;

  // Messages
  messages: CoachMessage[];
  sendMessage: (text: string, ragContext?: string) => Promise<CoachResponse | null>;
  sendVoiceMessage: (audioBlob: Blob) => Promise<CoachResponse | null>;
  isLoading: boolean;

  // Course Mode
  currentCourse: CourseContext | null;
  setCourse: (courseContext: CourseContext) => Promise<void>;
  clearCourse: () => Promise<void>;
  
  // Exercises & Progress
  currentExercises: Exercise[];
  currentLevel: string | null;
  progressData: ProgressData | null;
  completeExercise: (exerciseId: string, userAnswer: string) => void;

  // History
  clearHistory: () => Promise<void>;
  
  // Status
  lastResponse: CoachResponse | null;
  quickReplies: string[];
  culturalNote: string | null;
}

export function useLanguageCoach({
  userId,
  sessionId,
  config = {},
  autoConnect = true
}: UseLanguageCoachOptions): UseLanguageCoachReturn {
  
  // State
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    isConnected: false,
    isConnecting: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [currentCourse, setCurrentCourse] = useState<CourseContext | null>(null);
  const [lastResponse, setLastResponse] = useState<CoachResponse | null>(null);
  const [currentExercises, setCurrentExercises] = useState<Exercise[]>([]);
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  
  // Client ref
  const clientRef = useRef<LanguageCoachClient | null>(null);
  
  // Generate session ID if not provided
  const finalSessionId = sessionId || `session_${userId}_${Date.now()}`;

  // Initialize client
  useEffect(() => {
    const context: LanguageCoachContext = {
      userId,
      sessionId: finalSessionId
    };

    const finalConfig: Partial<LanguageCoachConfig> = {
      apiUrl: process.env.NEXT_PUBLIC_LANGUAGE_COACH_URL || 'ws://localhost:8080',
      autoConnect,
      ...config
    };

    clientRef.current = new LanguageCoachClient(context, finalConfig);

    // Set up callbacks
    clientRef.current.onMessage((message) => {
      console.log('📨 New message:', message);
      setMessages(prev => [...prev, message]);
      
      // Update exercises and progress from coach response
      if (message.coachResponse) {
        updateFromCoachResponse(message.coachResponse);
      }
    });

    clientRef.current.onStatusChange((status) => {
      console.log('🔄 Status change:', status);
      setConnectionStatus(status);
    });

    clientRef.current.onError((error) => {
      console.error('❌ Language Coach error:', error);
      setConnectionStatus(prev => ({ ...prev, error }));
    });

    return () => {
      if (clientRef.current) {
        clientRef.current.disconnect();
      }
    };
  }, [userId, finalSessionId, autoConnect]);

  // Connection methods
  const connect = useCallback(async () => {
    if (clientRef.current) {
      await clientRef.current.connect();
    }
  }, []);

  const disconnect = useCallback(() => {
    if (clientRef.current) {
      clientRef.current.disconnect();
    }
  }, []);

  // Message methods
  const sendMessage = useCallback(async (text: string, ragContext: string = ''): Promise<CoachResponse | null> => {
    if (!clientRef.current?.isConnected) {
      throw new Error('Not connected to Language Coach');
    }

    setIsLoading(true);
    
    try {
      const response = await clientRef.current.sendMessage(text, ragContext);
      setLastResponse(response);
      updateFromCoachResponse(response);
      return response;
    } catch (error) {
      console.error('Failed to send message:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendVoiceMessage = useCallback(async (audioBlob: Blob): Promise<CoachResponse | null> => {
    if (!clientRef.current?.isConnected) {
      throw new Error('Not connected to Language Coach');
    }

    setIsLoading(true);
    
    try {
      const response = await clientRef.current.sendVoiceMessage(audioBlob);
      setLastResponse(response);
      updateFromCoachResponse(response);
      return response;
    } catch (error) {
      console.error('Failed to send voice message:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Course methods
  const setCourse = useCallback(async (courseContext: CourseContext) => {
    if (!clientRef.current?.isConnected) {
      throw new Error('Not connected to Language Coach');
    }

    await clientRef.current.setCourseContext(courseContext);
    setCurrentCourse(courseContext);
  }, []);

  const clearCourse = useCallback(async () => {
    if (!clientRef.current?.isConnected) {
      throw new Error('Not connected to Language Coach');
    }

    await clientRef.current.clearCourseContext();
    setCurrentCourse(null);
  }, []);

  // History methods
  const clearHistory = useCallback(async () => {
    if (!clientRef.current?.isConnected) {
      throw new Error('Not connected to Language Coach');
    }

    await clientRef.current.clearHistory();
    setMessages([]);
  }, []);

  // Exercise methods
  const completeExercise = useCallback((exerciseId: string, userAnswer: string) => {
    setCurrentExercises(prev => prev.map(exercise => {
      if (exercise.id === exerciseId) {
        const isCorrect = exercise.correctAnswer === userAnswer;
        return {
          ...exercise,
          userAnswer,
          isCompleted: true,
          isCorrect,
          feedback: isCorrect ? 'Correct!' : `Incorrect. The correct answer is: ${exercise.correctAnswer}`
        };
      }
      return exercise;
    }));

    // Update progress data
    setProgressData(prev => {
      if (!prev) return null;
      
      const completedCount = prev.completedExercises + 1;
      const correctAnswers = currentExercises.filter(ex => ex.isCorrect).length + (currentExercises.find(ex => ex.id === exerciseId)?.correctAnswer === userAnswer ? 1 : 0);
      
      return {
        ...prev,
        completedExercises: completedCount,
        accuracy: completedCount > 0 ? (correctAnswers / completedCount) * 100 : 0,
        lastActivity: new Date()
      };
    });
  }, [currentExercises]);

  // Update state from coach response
  const updateFromCoachResponse = useCallback((response: CoachResponse) => {
    setLastResponse(response);

    // Extract exercises
    if (response.coachJSON.exercises) {
      const exercises: Exercise[] = [];
      
      if (response.coachJSON.exercises.recognition) {
        exercises.push({
          id: `recognition_${Date.now()}`,
          type: 'recognition',
          question: response.coachJSON.exercises.recognition.question,
          choices: response.coachJSON.exercises.recognition.choices,
          correctAnswer: response.coachJSON.exercises.recognition.answer,
          isCompleted: false
        });
      }

      if (response.coachJSON.exercises.production) {
        exercises.push({
          id: `production_${Date.now()}`,
          type: 'production',
          question: response.coachJSON.exercises.production.prompt,
          correctAnswer: response.coachJSON.exercises.production.modelAnswer,
          isCompleted: false
        });
      }

      setCurrentExercises(exercises);
    }

    // Update progress data
    setProgressData(prev => ({
      currentLevel: response.coachJSON.levelGuess,
      targetLanguage: response.stateDelta.targetLanguage,
      completedExercises: prev?.completedExercises || 0,
      totalExercises: (prev?.totalExercises || 0) + currentExercises.length,
      accuracy: prev?.accuracy || 0,
      streakDays: prev?.streakDays || 0,
      lastActivity: new Date()
    }));
  }, [currentExercises.length]);

  // Derived state
  const quickReplies = lastResponse?.quickReplies || [];
  const culturalNote = lastResponse?.coachJSON.culturalNote || null;
  const currentLevel = lastResponse?.coachJSON.levelGuess || null;

  return {
    // Connection
    isConnected: connectionStatus.isConnected,
    isConnecting: connectionStatus.isConnecting,
    connectionError: connectionStatus.error || null,
    connect,
    disconnect,

    // Messages
    messages,
    sendMessage,
    sendVoiceMessage,
    isLoading,

    // Course Mode
    currentCourse,
    setCourse,
    clearCourse,

    // Exercises & Progress
    currentExercises,
    currentLevel,
    progressData,
    completeExercise,

    // History
    clearHistory,

    // Status
    lastResponse,
    quickReplies,
    culturalNote
  };
}