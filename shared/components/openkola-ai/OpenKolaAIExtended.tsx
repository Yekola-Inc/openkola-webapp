"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { ChatHeader } from './components/ChatHeader';
import { ChatStatus, TypingIndicator } from './components/ChatStatus';
import { ConversationSidebar } from './components/ConversationSidebar';
import { useWebSocket } from './hooks/useWebSocket';
import { useConversations } from './hooks/useConversations';
import { Message, ChatContext, ChatConfig } from './types';
import { cn } from '@/lib/utils';

interface OpenKolaAIExtendedProps {
  context: ChatContext;
  config?: Partial<ChatConfig>;
  className?: string;
  position?: 'sidebar' | 'modal' | 'inline' | 'fullscreen';
  width?: string | number;
  height?: string | number;
  onClose?: () => void;
  onMinimize?: () => void;
  showConversations?: boolean;
}

export function OpenKolaAIExtended({
  context,
  config = {},
  className,
  position = 'sidebar',
  width = position === 'sidebar' ? '100vw' : '100%',
  height = position === 'inline' ? '600px' : '100vh',
  onClose,
  onMinimize,
  showConversations = true
}: OpenKolaAIExtendedProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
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

  // Conversations management
  const {
    conversations,
    activeConversationId,
    isLoading: conversationsLoading,
    createConversation,
    deleteConversation,
    switchConversation,
    renameConversation,
    getActiveConversation,
    getConversationMessages,
    addMessage,
    clearConversationMessages
  } = useConversations(context.userId);

  // Load messages for active conversation
  useEffect(() => {
    if (activeConversationId) {
      const conversationMessages = getConversationMessages(activeConversationId);
      setMessages(conversationMessages);
    } else {
      setMessages([]);
    }
  }, [activeConversationId, getConversationMessages]);

  // WebSocket hook with conversation-aware message handling
  const {
    connectionStatus,
    sendMessage: socketSendMessage,
    retry
  } = useWebSocket({
    apiUrl: finalConfig.apiUrl,
    context: {
      ...context,
      conversationId: activeConversationId || undefined
    },
    onMessage: (message: Message) => {
      setMessages(prev => [...prev, message]);
      setIsLoading(false);
      
      if (activeConversationId) {
        addMessage(activeConversationId, message);
      }
    },
    onError: (error: string) => {
      console.error('OpenKola AI Error:', error);
      setIsLoading(false);
      
      const now = Date.now();
      if (lastErrorRef.current === error) return;
      
      lastErrorRef.current = error;
      
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
      
      errorTimeoutRef.current = setTimeout(() => {
        lastErrorRef.current = '';
      }, 5000);
      
      if (error.includes('connect') || error.includes('unavailable')) {
        const errorMessage: Message = {
          id: `error_${now}`,
          type: 'system',
          content: finalConfig.offlineMessage || 'Connection lost. Retrying...',
          timestamp: new Date()
        };
        
        setMessages(prev => {
          const lastMsg = prev[prev.length - 1];
          if (lastMsg && lastMsg.type === 'system' && lastMsg.content.includes('Connection')) {
            return prev;
          }
          return [...prev, errorMessage];
        });
      }
    }
  });

  const handleSendMessage = useCallback((content: string) => {
    if (!activeConversationId) return;

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      type: 'user',
      content,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Add to conversation
    addMessage(activeConversationId, userMessage);

    // Try to send via WebSocket
    const sent = socketSendMessage(content);
    if (!sent) {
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
  }, [activeConversationId, addMessage, socketSendMessage, finalConfig.offlineMessage]);

  const handleNewConversation = useCallback(() => {
    const newConv = createConversation(context, `New Chat ${conversations.length + 1}`);
    switchConversation(newConv.id);
  }, [createConversation, switchConversation, context, conversations.length]);

  const handleConversationSelect = useCallback((conversationId: string) => {
    switchConversation(conversationId);
  }, [switchConversation]);

  const handleDeleteConversation = useCallback((conversationId: string) => {
    deleteConversation(conversationId);
  }, [deleteConversation]);

  const handleRenameConversation = useCallback((conversationId: string, newTitle: string) => {
    renameConversation(conversationId, newTitle);
  }, [renameConversation]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Mount effect
  useEffect(() => {
    setIsMounted(true);
    
    return () => {
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
    };
  }, []);

  if (!isMounted || conversationsLoading) {
    return (
      <div 
        className={cn(
          "flex items-center justify-center bg-gray-50 dark:bg-gray-900",
          position === 'sidebar' && "fixed inset-0 z-50",
          position === 'modal' && "rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg",
          position === 'fullscreen' && "fixed inset-0 z-50",
          className
        )}
        style={{ width: position === 'inline' ? width : undefined, height: position === 'inline' ? height : undefined }}
      >
        <div className="text-center">
          <div className="w-6 h-6 border-2 border-gray-300 dark:border-gray-600 border-t-green-500 rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">Loading OpenKola AI...</p>
        </div>
      </div>
    );
  }

  const activeConversation = getActiveConversation();

  return (
    <div 
      className={cn(
        "flex bg-white dark:bg-gray-900 font-mono",
        position === 'sidebar' && "fixed inset-0 z-50",
        position === 'modal' && "rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden",
        position === 'inline' && "border border-gray-200 dark:border-gray-700 rounded-lg",
        position === 'fullscreen' && "fixed inset-0 z-50",
        className
      )}
      style={{ 
        width: position === 'inline' ? width : undefined, 
        height: position === 'inline' ? height : undefined 
      }}
    >
      {/* Conversation Sidebar */}
      {showConversations && (
        <ConversationSidebar
          conversations={conversations}
          activeConversationId={activeConversationId}
          onConversationSelect={handleConversationSelect}
          onNewConversation={handleNewConversation}
          onDeleteConversation={handleDeleteConversation}
          onRenameConversation={handleRenameConversation}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <ChatHeader
          title={activeConversation?.title || "OpenKola AI"}
          subtitle={
            activeConversation?.context.courseId === 'catalog' 
              ? 'Course Discovery' 
              : activeConversation?.context.courseId
              ? 'Learning Assistant'
              : 'AI Assistant'
          }
          onClose={onClose}
          onMinimize={onMinimize}
          showActions={position !== 'inline'}
        />

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-800 space-y-1">
          {messages.length === 0 && activeConversation && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <div className="w-16 h-16 mx-auto mb-4 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                  AI
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2 font-mono">
                Welcome to {activeConversation.title}
              </h3>
              <p className="text-sm font-mono">
                Start a conversation by typing your message below.
              </p>
            </div>
          )}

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
            isLoading={isLoading}
            isConnected={connectionStatus.isConnected}
            placeholder={
              activeConversation 
                ? finalConfig.placeholder 
                : "Select or create a conversation to start chatting..."
            }
            maxLength={1000}
            disabled={!activeConversation}
          />

          <ChatStatus
            status={connectionStatus}
            onRetry={retry}
            className="mt-3"
          />
        </div>
      </div>
    </div>
  );
}