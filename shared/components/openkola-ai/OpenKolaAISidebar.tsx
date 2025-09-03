"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { ChatHeader } from './components/ChatHeader';
import { ChatStatus, TypingIndicator } from './components/ChatStatus';
import { useWebSocket } from './hooks/useWebSocket';
import { useConversations } from './hooks/useConversations';
import { Message, ChatContext, ChatConfig } from './types';
import { Icons } from '@/shared/components/icons';
import { cn } from '@/lib/utils';

interface OpenKolaAISidebarProps {
  context: ChatContext;
  config?: Partial<ChatConfig>;
  className?: string;
  width?: string | number;
  height?: string | number;
  onClose?: () => void;
  onMinimize?: () => void;
  showConversationSelector?: boolean;
}

export function OpenKolaAISidebar({
  context,
  config = {},
  className,
  width = '384px',
  height = '100%',
  onClose,
  onMinimize,
  showConversationSelector = true
}: OpenKolaAISidebarProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [showConversations, setShowConversations] = useState(false);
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

  // WebSocket hook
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
    setShowConversations(false);
  }, [createConversation, switchConversation, context, conversations.length]);

  const handleConversationSelect = useCallback((conversationId: string) => {
    switchConversation(conversationId);
    setShowConversations(false);
  }, [switchConversation]);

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
          "flex items-center justify-center bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg",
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

  const activeConversation = getActiveConversation();

  return (
    <div 
      className={cn(
        "flex flex-col bg-white dark:bg-gray-900 font-mono border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden",
        className
      )}
      style={{ width, height }}
    >
      {/* Header with Conversation Selector */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
            AI
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {activeConversation?.title || "OpenKola AI"}
              </h3>
              {showConversationSelector && (
                <button
                  onClick={() => setShowConversations(!showConversations)}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
                  title={showConversations ? "Hide conversations" : "Show conversations"}
                >
                  <Icons.chevronDown className={cn(
                    "w-3 h-3 transition-transform",
                    showConversations && "rotate-180"
                  )} />
                </button>
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {activeConversation?.context.courseId === 'catalog' 
                ? 'Course Discovery' 
                : 'Learning Assistant'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          {showConversationSelector && (
            <button
              onClick={handleNewConversation}
              className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
              title="New conversation"
            >
              <Icons.plus className="w-3 h-3" />
            </button>
          )}
          {onMinimize && (
            <button
              onClick={onMinimize}
              className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
              title="Minimize"
            >
              <Icons.chevronDown className="w-3 h-3" />
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded transition-colors"
              title="Close"
            >
              <Icons.close className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Conversations Dropdown */}
      {showConversations && showConversationSelector && (
        <div className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 max-h-48 overflow-y-auto">
          <div className="p-2 space-y-1">
            {conversations
              .sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime())
              .slice(0, 10)
              .map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => handleConversationSelect(conv.id)}
                  className={cn(
                    "w-full text-left p-2 rounded text-xs transition-colors",
                    conv.id === activeConversationId
                      ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                      : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
                  )}
                >
                  <div className="font-medium truncate">{conv.title}</div>
                  <div className="text-gray-500 dark:text-gray-500 truncate">
                    {conv.lastMessage || 'No messages'}
                  </div>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-3 bg-gray-50 dark:bg-gray-800 space-y-1">
        {messages.length === 0 && activeConversation && (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400">
            <div className="text-sm font-mono">
              Start a conversation by typing below.
            </div>
          </div>
        )}

        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            message={message}
            showTimestamp={false}
            showAvatar={true}
          />
        ))}

        {isLoading && finalConfig.enableTypingIndicator && (
          <TypingIndicator />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-3">
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          isConnected={connectionStatus.isConnected}
          placeholder={
            activeConversation 
              ? finalConfig.placeholder 
              : "Select or create a conversation..."
          }
          maxLength={1000}
          disabled={!activeConversation}
          showSendButton={true}
        />

        <ChatStatus
          status={connectionStatus}
          onRetry={retry}
          className="mt-2"
        />
      </div>
    </div>
  );
}