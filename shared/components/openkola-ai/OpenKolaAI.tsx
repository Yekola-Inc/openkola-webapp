"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { ChatHeader } from './components/ChatHeader';
import { ChatStatus, TypingIndicator } from './components/ChatStatus';
import { useWebSocket } from './hooks/useWebSocket';
import { ChatStorage } from './utils/storage';
import { Message, ChatContext, ChatConfig } from './types';
import { cn } from '@/lib/utils';

interface OpenKolaAIProps {
  context: ChatContext;
  config?: Partial<ChatConfig>;
  className?: string;
  position?: 'sidebar' | 'modal' | 'inline';
  width?: string | number;
  height?: string | number;
  onClose?: () => void;
  onMinimize?: () => void;
}

export function OpenKolaAI({
  context,
  config = {},
  className,
  position = 'sidebar',
  width = position === 'sidebar' ? '384px' : '100%',
  height = position === 'inline' ? '600px' : '100%',
  onClose,
  onMinimize
}: OpenKolaAIProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const storageRef = useRef(ChatStorage.getInstance());
  const lastErrorRef = useRef<string>('');
  const errorTimeoutRef = useRef<NodeJS.Timeout>();

  const finalConfig = useMemo<ChatConfig>(() => ({
    maxMessages: 50,
    enableHistory: true,
    enableTypingIndicator: true,
    placeholder: "Ask me anything...",
    theme: 'auto',
    ...config
  }), [config]);

  // Load messages from localStorage
  const loadStoredMessages = useCallback(() => {
    if (!finalConfig.enableHistory || typeof window === 'undefined') return;
    
    const courseId = context.courseId || 'general';
    const storedMessages = storageRef.current.loadMessages(courseId, context.userId);
    
    if (storedMessages.length > 0) {
      setMessages(storedMessages);
    } else if (finalConfig.welcomeMessage) {
      // Add welcome message if no history
      const welcomeMessage: Message = {
        id: `welcome_${Date.now()}`,
        type: 'assistant',
        content: finalConfig.welcomeMessage,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
      storageRef.current.saveMessage(welcomeMessage, courseId, context.userId);
    }
  }, [context.courseId, context.userId, finalConfig.enableHistory, finalConfig.welcomeMessage]);

  // WebSocket hook needs to be declared before callbacks that use connectionStatus
  const {
    connectionStatus,
    sendMessage: socketSendMessage,
    sendVoiceMessage: socketSendVoiceMessage,
    retry
  } = useWebSocket({
    apiUrl: finalConfig.apiUrl,
    context,
    onMessage: (message: Message) => {
      setMessages(prev => [...prev, message]);
      setIsLoading(false);
      
      if (finalConfig.enableHistory) {
        const courseId = context.courseId || 'general';
        storageRef.current.saveMessage(message, courseId, context.userId, connectionStatus.isConnected);
      }
    },
    onError: (error: string) => {
      console.error('OpenKola AI Error:', error);
      setIsLoading(false);
      
      // Prevent duplicate error messages
      const now = Date.now();
      if (lastErrorRef.current === error) {
        return; // Skip duplicate error
      }
      
      lastErrorRef.current = error;
      
      // Clear previous error timeout
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
      
      // Reset error after 5 seconds
      errorTimeoutRef.current = setTimeout(() => {
        lastErrorRef.current = '';
      }, 5000);
      
      // Only show error message for connection failures, not for every retry
      if (error.includes('connect') || error.includes('unavailable')) {
        const errorMessage: Message = {
          id: `error_${now}`,
          type: 'system',
          content: finalConfig.offlineMessage || 
            'Connection lost. Retrying...',
          timestamp: new Date()
        };
        
        setMessages(prev => {
          // Check if the last message is already an error message
          const lastMsg = prev[prev.length - 1];
          if (lastMsg && lastMsg.type === 'system' && lastMsg.content.includes('Connection')) {
            return prev; // Don't add duplicate error messages
          }
          return [...prev, errorMessage];
        });
      }
    },
    onAudioQualityWarning: (warning) => {
      console.log('⚠️ [UI] Received audio quality warning - stopping thinking mode', warning);
      
      // Stop loading/thinking indicator immediately
      setIsLoading(false);
      
      // Create warning message
      const warningMessage: Message = {
        id: `warning_${Date.now()}`,
        type: 'system',
        content: `⚠️ Qualité audio insuffisante\n\n${warning.feedback}\n\n💡 Conseils pour améliorer :\n${warning.suggestions.map(s => `• ${s}`).join('\n')}`,
        timestamp: new Date(),
        metadata: {
          isWarning: true,
          audioQuality: warning.quality
        }
      };
      
      console.log('📝 [DEBUG] Created warning message:', warningMessage);
      console.log('📝 [DEBUG] Current messages count before:', messages.length);
      
      setMessages(prev => {
        const newMessages = [...prev, warningMessage];
        console.log('📝 [DEBUG] New messages count after:', newMessages.length);
        console.log('📝 [DEBUG] Last message added:', newMessages[newMessages.length - 1]);
        return newMessages;
      });
    }
  });


  const handleSendMessage = useCallback((content: string) => {
    const userMessage: Message = {
      id: `user_${Date.now()}`,
      type: 'user',
      content,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    if (finalConfig.enableHistory) {
      const courseId = context.courseId || 'general';
      storageRef.current.saveMessage(userMessage, courseId, context.userId, connectionStatus.isConnected);
    }

    // Préparer l'historique de conversation (sans inclure le message actuel)
    const conversationHistory = messages.map(msg => ({
      id: msg.id,
      role: msg.type === 'assistant' ? 'assistant' : msg.type === 'user' ? 'user' : 'system',
      content: msg.content,
      timestamp: msg.timestamp,
      hasAudio: !!msg.metadata?.audioData
    }));

    console.log('📚 Sending message with conversation history:', {
      currentMessage: content,
      historyLength: conversationHistory.length,
      courseId: context.courseId
    });

    // Try to send via WebSocket with conversation history
    const sent = socketSendMessage(content, conversationHistory);
    if (!sent) {
      // Fallback: show offline message (but don't save it to prevent spam)
      setTimeout(() => {
        const errorMessage: Message = {
          id: `error_${Date.now()}`,
          type: 'system',
          content: finalConfig.offlineMessage || 
            'Sorry, I\'m currently unavailable. Please try again later.',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorMessage]);
        setIsLoading(false);
      }, 1000);
    }
  }, [context.courseId, context.userId, finalConfig.enableHistory, socketSendMessage, connectionStatus.isConnected, finalConfig.offlineMessage, messages]);

  const handleSendVoiceMessage = useCallback((audioBlob: Blob, audioBase64: string) => {
    console.log('🎤 Handling voice message:', { size: audioBlob.size, base64Length: audioBase64.length });
    
    // Create voice message for UI
    const voiceMessage: Message = {
      id: `voice_${Date.now()}`,
      type: 'user',
      content: '[Message vocal]',
      timestamp: new Date(),
      metadata: {
        isVoiceMessage: true,
        audioBlob: audioBlob
      }
    };

    setMessages(prev => [...prev, voiceMessage]);
    setIsLoading(true);

    if (finalConfig.enableHistory) {
      const courseId = context.courseId || 'general';
      storageRef.current.saveMessage(voiceMessage, courseId, context.userId, connectionStatus.isConnected);
    }

    // Préparer l'historique de conversation (sans inclure le message vocal actuel)
    const conversationHistory = messages.map(msg => ({
      id: msg.id,
      role: msg.type === 'assistant' ? 'assistant' : msg.type === 'user' ? 'user' : 'system',
      content: msg.content,
      timestamp: msg.timestamp,
      hasAudio: !!msg.metadata?.audioData || !!msg.metadata?.isVoiceMessage
    }));

    console.log('🎤📚 Sending voice message with conversation history:', {
      base64Length: audioBase64.length,
      historyLength: conversationHistory.length,
      courseId: context.courseId
    });

    // Send voice message with conversation history
    const sent = socketSendVoiceMessage(audioBase64, 'fr', 'fr', conversationHistory);
    if (!sent) {
      // Fallback: show offline message
      setTimeout(() => {
        const errorMessage: Message = {
          id: `error_${Date.now()}`,
          type: 'system',
          content: 'Impossible d\'envoyer le message vocal. Veuillez réessayer.',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorMessage]);
        setIsLoading(false);
      }, 1000);
    }
  }, [context.courseId, context.userId, finalConfig.enableHistory, socketSendVoiceMessage, connectionStatus.isConnected, messages]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Load stored messages on mount and cleanup old ones
  useEffect(() => {
    setIsMounted(true);
    
    // Clean up old messages before loading
    if (finalConfig.enableHistory) {
      const courseId = context.courseId || 'general';
      storageRef.current.cleanupMessages(courseId, context.userId);
    }
    
    loadStoredMessages();
    
    // Cleanup on unmount
    return () => {
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
    };
  }, []); // Only run on mount

  if (!isMounted) {
    return (
      <div 
        className={cn(
          "flex items-center justify-center bg-gray-50 dark:bg-gray-900",
          position === 'sidebar' && "fixed right-0 top-16 border-l border-gray-200 dark:border-gray-700",
          position === 'modal' && "rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg",
          className
        )}
        style={{ width, height }}
      >
        <div className="text-center">
          <div className="w-6 h-6 border-2 border-gray-300 dark:border-gray-600 border-t-green-500 rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">Loading OpenKola AI...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "flex flex-col bg-white dark:bg-gray-900 font-mono",
        position === 'sidebar' && "fixed right-0 top-16 border-l border-gray-200 dark:border-gray-700 z-10",
        position === 'modal' && "rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden",
        position === 'inline' && "border border-gray-200 dark:border-gray-700 rounded-lg",
        className
      )}
      style={{ width, height }}
    >
      {/* Header */}
      <ChatHeader
        title="OpenKola AI"
        subtitle={context.courseId === 'catalog' ? 'Course Discovery' : 'Learning Assistant'}
        onClose={onClose}
        onMinimize={onMinimize}
        showActions={position !== 'inline'}
      />

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-800 space-y-1">
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            message={message}
            showTimestamp={true}
            showAvatar={true}
          />
        ))}

        {isLoading && finalConfig.enableTypingIndicator && (
          <TypingIndicator />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4">
        <ChatInput
          onSendMessage={handleSendMessage}
          onSendVoiceMessage={handleSendVoiceMessage}
          isLoading={isLoading}
          isConnected={connectionStatus.isConnected}
          placeholder={finalConfig.placeholder}
          maxLength={1000}
        />

        <ChatStatus
          status={connectionStatus}
          onRetry={retry}
          className="mt-3"
        />
      </div>
    </div>
  );
}