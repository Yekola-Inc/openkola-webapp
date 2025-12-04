"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { ChatStatus, TypingIndicator } from './components/ChatStatus';
import { useWebSocket } from './hooks/useWebSocket';
import { useConversations } from './hooks/useConversations';
import { Message, ChatContext, ChatConfig } from './types';
import { X, Minimize2, Maximize2, Plus, Trash2, Edit3 } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface OpenKolaAIErgonomicProps {
  context: ChatContext;
  config?: Partial<ChatConfig>;
  className?: string;
  width?: string | number;
  height?: string | number;
  onClose?: () => void;
  onMinimize?: () => void;
}

export function OpenKolaAIErgonomic({
  context,
  config = {},
  className,
  width = '384px',
  height = '100%',
  onClose,
  onMinimize
}: OpenKolaAIErgonomicProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [showNewChatInput, setShowNewChatInput] = useState(false);
  const [newChatTitle, setNewChatTitle] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const [showConversations, setShowConversations] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastErrorRef = useRef<string>('');
  const errorTimeoutRef = useRef<NodeJS.Timeout>();
  const activeConversationIdRef = useRef<string | null>(null);
  const addMessageRef = useRef<typeof addMessage | null>(null);

  const finalConfig = useMemo<ChatConfig>(() => ({
    maxMessages: 50,
    enableHistory: true,
    enableTypingIndicator: true,
    placeholder: "Ask me anything...",
    theme: 'auto',
    ...config
  }), [config]);

  // Conversations management - scoped by courseId for separate conversations per course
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
  } = useConversations(context.userId, context.courseId || 'general');

  // Keep refs updated for use in callbacks (prevents stale closure issues)
  useEffect(() => {
    activeConversationIdRef.current = activeConversationId;
  }, [activeConversationId]);

  useEffect(() => {
    addMessageRef.current = addMessage;
  }, [addMessage]);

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
      console.log('📥 [OpenKolaAI] Received message:', message.type, message.id);
      setMessages(prev => [...prev, message]);
      setIsLoading(false);

      // Use refs to always get current values (prevents stale closure issues)
      const currentConversationId = activeConversationIdRef.current;
      const currentAddMessage = addMessageRef.current;

      console.log('📥 [OpenKolaAI] Current conversation ID (from ref):', currentConversationId);

      if (currentConversationId && currentAddMessage) {
        console.log('💾 [OpenKolaAI] Saving assistant message to conversation:', currentConversationId);
        currentAddMessage(currentConversationId, message);
      } else {
        console.warn('⚠️ [OpenKolaAI] Cannot save message - no active conversation or addMessage not ready');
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

  // Build RAG context from lesson metadata
  const buildRagContext = useCallback(() => {
    const metadata = context.metadata;
    if (!metadata) return '';

    const parts: string[] = [];

    if (metadata.courseTitle) {
      parts.push(`Cours: ${metadata.courseTitle}`);
    }
    if (metadata.languageTaught) {
      parts.push(`Langue enseignée: ${metadata.languageTaught}`);
    }
    if (metadata.moduleTitle) {
      parts.push(`Module: ${metadata.moduleTitle}`);
    }
    if (metadata.lessonTitle) {
      parts.push(`Leçon: ${metadata.lessonTitle}`);
    }
    if (metadata.lessonType) {
      parts.push(`Type de leçon: ${metadata.lessonType}`);
    }
    if (metadata.lessonContent) {
      parts.push(`\nContenu de la leçon:\n${metadata.lessonContent}`);
    }

    return parts.length > 0
      ? `=== CONTEXTE DU COURS ===\n${parts.join('\n')}\n=== FIN DU CONTEXTE ===`
      : '';
  }, [context.metadata]);

  const handleSendMessage = useCallback((content: string) => {
    if (!activeConversationId) {
      console.warn('⚠️ [OpenKolaAI] No active conversation, cannot send message');
      return;
    }

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      type: 'user',
      content,
      timestamp: new Date()
    };

    console.log('📤 [OpenKolaAI] Sending user message:', userMessage.id, 'to conversation:', activeConversationId);

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Save user message to conversation
    console.log('💾 [OpenKolaAI] Saving user message to conversation:', activeConversationId);
    addMessage(activeConversationId, userMessage);

    // Build RAG context from lesson metadata
    const ragContext = buildRagContext();

    const sent = socketSendMessage(content, undefined, ragContext);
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
  }, [activeConversationId, addMessage, socketSendMessage, finalConfig.offlineMessage, buildRagContext]);

  const handleCreateNewChat = useCallback(() => {
    if (newChatTitle.trim()) {
      const newConv = createConversation(context, newChatTitle.trim());
      switchConversation(newConv.id);
      setNewChatTitle('');
      setShowNewChatInput(false);
    } else {
      const newConv = createConversation(context);
      switchConversation(newConv.id);
      setShowNewChatInput(false);
    }
  }, [createConversation, switchConversation, context, newChatTitle]);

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
          "flex items-center justify-center bg-white dark:bg-[#0E0E13] border-l border-gray-200 dark:border-[#27272A]",
          className
        )}
        style={{ width, height }}
      >
        <div className="text-center">
          <div className="w-6 h-6 border-2 border-gray-300 dark:border-[#71717A] border-t-black dark:border-t-white rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm text-gray-600 dark:text-[#71717A] font-light">Loading...</p>
        </div>
      </div>
    );
  }

  const activeConversation = getActiveConversation();
  const recentConversations = conversations
    .sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime())
    .slice(0, 3);

  // Minimized state - floating button
  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsMinimized(false)}
          className="w-14 h-14 bg-yellow-400 rounded-lg p-1 hover:scale-105 transition-transform duration-200 shadow-lg"
        >
          <div className="w-full h-full rounded-md overflow-hidden">
            <Image
              src="/openkola-ai.png"
              alt="OpenKola AI"
              width={56}
              height={56}
              className="w-full h-full object-cover"
            />
          </div>
        </button>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "flex flex-col bg-white dark:bg-[#0E0E13] border-l border-gray-200 dark:border-[#27272A] overflow-hidden",
        className
      )}
      style={{ width, height }}
    >
      {/* Header - Vapi style */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-[#27272A]">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-10 h-10 bg-yellow-400 rounded-lg p-1">
              <div className="w-full h-full rounded-md overflow-hidden">
                <Image
                  src="/openkola-ai.png"
                  alt="OpenKola AI"
                  width={40}
                  height={40}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            {connectionStatus.isConnected && (
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-[#0E0E13]" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
              OpenKola AI
            </h3>
            <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
              {connectionStatus.isConnected ? 'Course Discovery Assistant' : 'Connecting...'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowConversations(!showConversations)}
            className="w-8 h-8 flex items-center justify-center text-gray-400 dark:text-[#71717A] hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#18181B] transition-colors duration-200"
            aria-label="Toggle conversations"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsMinimized(true)}
            className="w-8 h-8 flex items-center justify-center text-gray-400 dark:text-[#71717A] hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#18181B] transition-colors duration-200"
            aria-label="Minimize"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Conversation Selector - Collapsible */}
      {showConversations && (
        <div className="p-4 border-b border-gray-200 dark:border-[#27272A] bg-gray-50 dark:bg-[#18181B]">
          <div className="space-y-2">
            {recentConversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => {
                  switchConversation(conv.id);
                  setShowConversations(false);
                }}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors duration-200",
                  conv.id === activeConversationId
                    ? "bg-gray-100 dark:bg-[#27272A] border border-gray-200 dark:border-[#3F3F46]"
                    : "hover:bg-gray-100 dark:hover:bg-[#27272A]/50"
                )}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-light tracking-tight text-black dark:text-white truncate">
                    {conv.title.length > 20 ? conv.title.substring(0, 20) + '...' : conv.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-[#71717A] font-light">
                    {conv.messageCount} messages
                  </p>
                </div>
                {conv.id === activeConversationId && conversations.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Delete this conversation?')) {
                        deleteConversation(conv.id);
                      }
                    }}
                    className="w-6 h-6 flex items-center justify-center text-gray-400 dark:text-[#71717A] hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#27272A] rounded transition-colors duration-200"
                    title="Delete conversation"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </button>
            ))}
            
            <button
              onClick={() => {
                handleCreateNewChat();
                setShowConversations(false);
              }}
              className="w-full p-3 bg-black dark:bg-white text-white dark:text-black rounded-lg flex items-center justify-center gap-2 hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors duration-200 font-light"
            >
              <Plus className="w-4 h-4" />
              New Conversation
            </button>
          </div>
        </div>
      )}

      {/* Active Conversation Info */}
      {activeConversation && (
        <div className="p-4 border-b border-gray-200 dark:border-[#27272A]">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-light tracking-tight text-black dark:text-white truncate">
                {activeConversation.title}
              </p>
              <p className="text-xs text-gray-500 dark:text-[#71717A] font-light">
                {activeConversation.messageCount} messages
              </p>
            </div>
            <button
              onClick={() => {
                const newTitle = prompt('Rename conversation:', activeConversation.title);
                if (newTitle && newTitle.trim()) {
                  renameConversation(activeConversation.id, newTitle.trim());
                }
              }}
              className="w-6 h-6 flex items-center justify-center text-gray-400 dark:text-[#71717A] hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#18181B] rounded transition-colors duration-200"
              title="Rename conversation"
            >
              <Edit3 className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50 dark:bg-[#18181B]">
        {messages.length === 0 && activeConversation && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-yellow-400 rounded-lg p-2 mx-auto mb-6">
              <div className="w-full h-full rounded-md overflow-hidden">
                <Image
                  src="/openkola-ai.png"
                  alt="OpenKola AI"
                  width={64}
                  height={64}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <h4 className="text-xl font-light text-black dark:text-white mb-4 tracking-tight">
              {activeConversation.title}
            </h4>
            <p className="text-gray-500 dark:text-[#71717A] font-light leading-relaxed max-w-sm mx-auto">
              Ask me about courses, languages, or learning paths. I'm here to help you discover the perfect learning journey.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div key={message.id} className={`flex gap-4 ${message.type === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className="w-8 h-8 flex-shrink-0 bg-yellow-400 rounded-lg p-0.5">
              <div className="w-full h-full rounded-md overflow-hidden">
                <Image
                  src="/openkola-ai.png"
                  alt="OpenKola AI"
                  width={32}
                  height={32}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className={`flex-1 max-w-[85%] ${message.type === 'user' ? 'text-right' : ''}`}>
              <div className={`rounded-lg p-4 ${
                message.type === 'user' 
                  ? 'bg-black dark:bg-white text-white dark:text-black' 
                  : 'bg-gray-100 dark:bg-[#27272A] text-black dark:text-white'
              }`}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap font-light">
                  {message.content}
                </p>
              </div>
              <p className="text-xs text-gray-400 dark:text-[#71717A] mt-2 px-1 font-medium">
                {message.timestamp.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </p>
            </div>
          </div>
        ))}

        {isLoading && finalConfig.enableTypingIndicator && (
          <div className="flex gap-4">
            <div className="w-8 h-8 flex-shrink-0 bg-yellow-400 rounded-lg p-0.5">
              <div className="w-full h-full rounded-md overflow-hidden">
                <Image
                  src="/openkola-ai.png"
                  alt="OpenKola AI"
                  width={32}
                  height={32}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="bg-gray-100 dark:bg-[#27272A] rounded-lg p-4">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 dark:bg-[#71717A] rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 dark:bg-[#71717A] rounded-full animate-bounce delay-100" />
                <div className="w-2 h-2 bg-gray-400 dark:bg-[#71717A] rounded-full animate-bounce delay-200" />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] p-6">
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          isConnected={connectionStatus.isConnected}
          placeholder={
            activeConversation 
              ? "Ask about courses, languages, or learning paths..."
              : "Create a conversation to start chatting..."
          }
          maxLength={1000}
          disabled={!activeConversation}
          showSendButton={true}
        />

        {!connectionStatus.isConnected && (
          <div className="mt-3 flex items-center gap-2 text-xs text-orange-600 dark:text-orange-400 font-light">
            <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse" />
            <span>Reconnecting...</span>
            <button
              onClick={retry}
              className="underline hover:no-underline font-medium"
            >
              Retry now
            </button>
          </div>
        )}
        
        <p className="text-xs text-gray-400 dark:text-[#71717A] mt-4 text-center font-light">
          OpenKola AI can help you discover courses and learning paths.
        </p>
      </div>
    </div>
  );
}