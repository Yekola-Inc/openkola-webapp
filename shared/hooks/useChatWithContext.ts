"use client";

import { useCallback, useEffect } from 'react';
import { useChatStore } from '../stores/chatStore';
import { Message, ChatContext } from '../components/openkola-ai/types';

interface UseChatWithContextProps {
  context: ChatContext;
  initialTitle?: string;
  onMessage?: (message: Message) => void;
}

interface UseChatWithContextReturn {
  // Current state
  activeConversationId: string | null;
  messages: Message[];
  isLoading: boolean;
  
  // Actions
  sendMessage: (content: string, metadata?: Record<string, any>) => Promise<void>;
  switchConversation: (conversationId: string) => boolean;
  createNewConversation: (title?: string) => string;
  clearCurrentConversation: () => void;
  deleteConversation: (conversationId: string) => boolean;
  
  // AI Context
  getAIContext: () => {
    systemPrompt: string;
    messageHistory: Array<{role: 'user' | 'assistant'; content: string}>;
    metadata: Record<string, any>;
  };
  
  // Conversations management
  conversations: Array<{
    id: string;
    title: string;
    lastMessage: string;
    lastMessageTime: Date;
    messageCount: number;
    isActive: boolean;
  }>;
}

export function useChatWithContext({ 
  context, 
  initialTitle, 
  onMessage 
}: UseChatWithContextProps): UseChatWithContextReturn {
  
  const {
    conversations,
    messages,
    activeConversationId,
    isLoading,
    createConversation,
    deleteConversation,
    switchConversation: switchConv,
    addMessage,
    getMessages,
    clearMessages,
    buildAIContext,
    getActiveConversation,
    getConversationsList,
  } = useChatStore();

  // Initialize conversation if needed
  useEffect(() => {
    if (!activeConversationId) {
      const newId = createConversation(context, initialTitle);
      switchConv(newId);
    }
  }, [activeConversationId, createConversation, switchConv, context, initialTitle]);

  // Get current messages
  const currentMessages = activeConversationId ? getMessages(activeConversationId) : [];

  // Send message with AI context
  const sendMessage = useCallback(async (content: string, metadata?: Record<string, any>) => {
    if (!activeConversationId) return;

    // Add user message
    const userMessage: Message = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'user',
      content,
      timestamp: new Date(),
      metadata
    };

    addMessage(activeConversationId, userMessage);
    onMessage?.(userMessage);

    try {
      // Build AI context for the API call
      const aiContext = buildAIContext(activeConversationId);
      
      // Call AI API with full context
      const response = await fetch('/api/v1/openkola-ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: aiContext.systemPrompt },
            ...aiContext.messageHistory,
            { role: 'user', content }
          ],
          metadata: aiContext.metadata,
          context: {
            conversationId: activeConversationId,
            ...context
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      
      // Add AI response
      const aiMessage: Message = {
        id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'assistant',
        content: data.message,
        timestamp: new Date(),
        metadata: {
          usage: data.usage,
          demo: data.demo,
          ...metadata
        },
        isStreaming: true // Enable typewriter effect
      };

      addMessage(activeConversationId, aiMessage);
      onMessage?.(aiMessage);

    } catch (error) {
      console.error('Failed to send message:', error);
      
      // Add error message
      const errorMessage: Message = {
        id: `error_${Date.now()}`,
        type: 'system',
        content: 'Désolé, une erreur est survenue. Veuillez réessayer.',
        timestamp: new Date(),
        metadata: { error: true }
      };

      addMessage(activeConversationId, errorMessage);
      onMessage?.(errorMessage);
    }
  }, [activeConversationId, addMessage, onMessage, buildAIContext, context]);

  // Switch conversation with context reinitialization
  const switchConversation = useCallback((conversationId: string) => {
    const success = switchConv(conversationId);
    if (success) {
      // Context is automatically rebuilt when needed via buildAIContext
      console.log(`Switched to conversation ${conversationId} with reinitialized context`);
    }
    return success;
  }, [switchConv]);

  // Create new conversation
  const createNewConversation = useCallback((title?: string) => {
    const newId = createConversation(context, title || initialTitle);
    switchConv(newId);
    return newId;
  }, [createConversation, switchConv, context, initialTitle]);

  // Clear current conversation
  const clearCurrentConversation = useCallback(() => {
    if (activeConversationId) {
      clearMessages(activeConversationId);
    }
  }, [activeConversationId, clearMessages]);

  // Delete conversation
  const deleteConv = useCallback((conversationId: string) => {
    return deleteConversation(conversationId);
  }, [deleteConversation]);

  // Get AI context
  const getAIContext = useCallback(() => {
    if (!activeConversationId) {
      return {
        systemPrompt: '',
        messageHistory: [],
        metadata: {}
      };
    }
    return buildAIContext(activeConversationId);
  }, [activeConversationId, buildAIContext]);

  // Format conversations for UI
  const conversationsList = getConversationsList().map(conv => ({
    id: conv.id,
    title: conv.title,
    lastMessage: conv.lastMessage || '',
    lastMessageTime: conv.lastMessageTime,
    messageCount: conv.messageCount,
    isActive: conv.isActive
  }));

  return {
    // Current state
    activeConversationId,
    messages: currentMessages,
    isLoading,
    
    // Actions
    sendMessage,
    switchConversation,
    createNewConversation,
    clearCurrentConversation,
    deleteConversation: deleteConv,
    
    // AI Context
    getAIContext,
    
    // Conversations management
    conversations: conversationsList
  };
}

// Utility hook for managing multiple contexts
export function useChatContextManager() {
  const {
    conversations,
    activeConversationId,
    createConversation,
    deleteConversation,
    switchConversation,
    getConversationsList,
    buildAIContext,
    reset
  } = useChatStore();

  // Create conversation with specific context
  const createContextualConversation = useCallback((
    context: ChatContext, 
    title?: string
  ) => {
    return createConversation(context, title);
  }, [createConversation]);

  // Switch between different course contexts
  const switchCourseContext = useCallback((courseId: string, userId: string) => {
    const courseConversations = getConversationsList().filter(
      conv => conv.context.courseId === courseId && conv.context.userId === userId
    );

    if (courseConversations.length > 0) {
      // Switch to most recent conversation for this course
      return switchConversation(courseConversations[0].id);
    } else {
      // Create new conversation for this course
      const newContext: ChatContext = {
        courseId,
        userId,
        sessionId: `session_${Date.now()}`,
        metadata: {
          contextType: 'course',
          autoCreated: true
        }
      };
      const newId = createConversation(newContext, `Course ${courseId}`);
      return switchConversation(newId);
    }
  }, [getConversationsList, switchConversation, createConversation]);

  // Get conversations by context
  const getConversationsByContext = useCallback((
    contextFilter: Partial<ChatContext>
  ) => {
    return getConversationsList().filter(conv => {
      return Object.entries(contextFilter).every(([key, value]) => 
        conv.context[key as keyof ChatContext] === value
      );
    });
  }, [getConversationsList]);

  // Build context for specific conversation
  const buildContextForConversation = useCallback((conversationId: string) => {
    return buildAIContext(conversationId);
  }, [buildAIContext]);

  return {
    // State
    conversations: getConversationsList(),
    activeConversationId,
    
    // Context management
    createContextualConversation,
    switchCourseContext,
    getConversationsByContext,
    buildContextForConversation,
    
    // Basic operations
    deleteConversation,
    reset
  };
}