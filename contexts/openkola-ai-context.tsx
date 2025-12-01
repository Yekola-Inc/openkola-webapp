"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useLanguageCoach } from "@/shared/hooks/useLanguageCoach";
import {
  CoachMessage,
  CoachResponse,
  CourseContext,
  Exercise,
  ProgressData
} from "@/shared/components/openkola-ai/types";

interface OpenKolaAIContextType {
  // UI State
  isOpen: boolean;
  openAI: () => void;
  closeAI: () => void;

  // Connection
  isConnected: boolean;
  isConnecting: boolean;
  connectionError: string | null;
  
  // Messages & Chat
  messages: CoachMessage[];
  isLoading: boolean;
  sendMessage: (content: string, ragContext?: string) => Promise<CoachResponse | null>;
  sendVoiceMessage: (audioBlob: Blob) => Promise<CoachResponse | null>;
  clearChat: () => Promise<void>;

  // Language Coach Features
  lastResponse: CoachResponse | null;
  quickReplies: string[];
  culturalNote: string | null;
  currentLevel: string | null;

  // Course Mode
  currentCourse: CourseContext | null;
  setCourse: (courseContext: CourseContext) => Promise<void>;
  clearCourse: () => Promise<void>;

  // Exercises & Progress
  currentExercises: Exercise[];
  progressData: ProgressData | null;
  completeExercise: (exerciseId: string, userAnswer: string) => void;
}

const OpenKolaAIContext = createContext<OpenKolaAIContextType | undefined>(undefined);

interface OpenKolaAIProviderProps {
  children: React.ReactNode;
  userId: string;
  sessionId?: string;
  autoConnect?: boolean;
}

function OpenKolaAIProvider({ 
  children, 
  userId, 
  sessionId,
  autoConnect = true 
}: OpenKolaAIProviderProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Initialize Language Coach only if autoConnect is true
  const languageCoach = autoConnect ? useLanguageCoach({
    userId,
    sessionId,
    autoConnect,
    config: {
      apiUrl: process.env.NEXT_PUBLIC_LANGUAGE_COACH_URL || 'ws://localhost:8080'
    }
  }) : null;

  // Add welcome message if no messages
  useEffect(() => {
    if (languageCoach && languageCoach.messages.length === 0 && languageCoach.isConnected) {
      // No need to add welcome message - Language Coach API will handle initial interaction
    }
  }, [languageCoach?.isConnected, languageCoach?.messages.length]);

  const openAI = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeAI = useCallback(() => {
    setIsOpen(false);
  }, []);

  const sendMessage = useCallback(async (content: string, ragContext?: string) => {
    if (!languageCoach) return null;
    return await languageCoach.sendMessage(content, ragContext);
  }, [languageCoach]);

  const sendVoiceMessage = useCallback(async (audioBlob: Blob) => {
    if (!languageCoach) return null;
    return await languageCoach.sendVoiceMessage(audioBlob);
  }, [languageCoach]);

  const clearChat = useCallback(async () => {
    if (!languageCoach) return;
    await languageCoach.clearHistory();
  }, [languageCoach]);

  // Demo data for immediate visibility (no specific language - user selects from 4 options)
  const demoProgressData = {
    currentLevel: 'A0',
    targetLanguage: '', // Empty - user chooses: Lingala, Swahili, Tshiluba, or Yoruba
    completedExercises: 0,
    totalExercises: 20,
    accuracy: 0,
    streakDays: 0,
    lastActivity: new Date()
  };

  const demoQuickReplies = [
    "Comment dit-on 'merci' ?",
    "Explique-moi cette phrase",
    "Donne-moi un exercice",
    "Parle-moi de la culture"
  ];

  const contextValue: OpenKolaAIContextType = {
    // UI State
    isOpen,
    openAI,
    closeAI,

    // Connection - Show connected for demo
    isConnected: languageCoach?.isConnected || false,
    isConnecting: languageCoach?.isConnecting || false,
    connectionError: languageCoach?.connectionError || null,

    // Messages & Chat
    messages: languageCoach?.messages || [],
    isLoading: languageCoach?.isLoading || false,
    sendMessage,
    sendVoiceMessage,
    clearChat,

    // Language Coach Features - Use demo data when available
    lastResponse: languageCoach?.lastResponse || null,
    quickReplies: (languageCoach?.quickReplies?.length ?? 0) > 0 ? (languageCoach?.quickReplies ?? demoQuickReplies) : demoQuickReplies,
    culturalNote: languageCoach?.culturalNote || null,
    currentLevel: languageCoach?.currentLevel || 'A1',

    // Course Mode
    currentCourse: languageCoach?.currentCourse || null,
    setCourse: languageCoach?.setCourse || (async () => {}),
    clearCourse: languageCoach?.clearCourse || (async () => {}),

    // Exercises & Progress - Use demo data
    currentExercises: languageCoach?.currentExercises || [],
    progressData: languageCoach?.progressData || demoProgressData,
    completeExercise: languageCoach?.completeExercise || (() => {})
  };

  return (
    <OpenKolaAIContext.Provider value={contextValue}>
      {children}
    </OpenKolaAIContext.Provider>
  );
}

function useOpenKolaAI() {
  const context = useContext(OpenKolaAIContext);
  if (!context) {
    throw new Error("useOpenKolaAI must be used within an OpenKolaAIProvider");
  }
  return context;
}

export { OpenKolaAIProvider, useOpenKolaAI };