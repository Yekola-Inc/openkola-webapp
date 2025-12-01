"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useTranslations } from "next-intl";
import { io, Socket } from "socket.io-client";
import { Icons } from "@/shared/components/icons";

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIContext {
  course: {
    title: string;
    languageTaught: string;
    level: string;
    type: string;
    region?: string;
  };
  learner: {
    name: string;
  };
  progress: {
    overallProgress: number;
    currentLesson?: {
      title: string;
      type: string;
      moduleTitle: string;
    };
    completedLessons: number;
    totalLessons: number;
  };
  strugglingAreas?: Array<{
    lessonTitle: string;
    attempts: number;
    score?: number;
  }>;
  teachingContext: string;
}

interface CourseAssistantProps {
  courseId: string;
  userId: string;
}

export function CourseAssistant({ courseId, userId }: CourseAssistantProps) {
  const t = useTranslations('ai');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoadingContext, setIsLoadingContext] = useState(true);
  const [aiContext, setAiContext] = useState<AIContext | null>(null);
  const [hasError, setHasError] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Security check to avoid server-side rendering
  const [isMounted, setIsMounted] = useState(false);

  // Define all hooks before any conditional logic
  const getStorageKey = useMemo((): string => {
    // Different key for catalog vs specific courses
    if (typeof window === 'undefined') {
      return courseId === 'catalog' ? `chat_history_catalog_${userId}_server` : `chat_history_course_${courseId}_${userId}_server`;
    }
    
    // Get or create a unique tabId only once
    let tabId = window.sessionStorage.getItem('tabId');
    if (!tabId) {
      tabId = `tab_${Date.now()}`;
      window.sessionStorage.setItem('tabId', tabId);
    }
    
    if (courseId === 'catalog') {
      return `chat_history_catalog_${userId}_${tabId}`;
    }
    return `chat_history_course_${courseId}_${userId}_${tabId}`;
  }, [courseId, userId]);

  const hasLocalHistory = useCallback((): boolean => {
    if (typeof window === 'undefined') {
      return false;
    }
    return localStorage.getItem(getStorageKey) !== null;
  }, [getStorageKey]);

  const saveToLocalStorage = useCallback((message: Message) => {
    // Only save on client side
    if (typeof window === 'undefined') {
      return;
    }
    
    const key = getStorageKey;
    try {
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      const updated = [...existing, message];
      
      // Si on dépasse 50 messages, reset l'historique en gardant seulement le nouveau message
      if (updated.length > 50) {
        const resetMessages = [message];
        localStorage.setItem(key, JSON.stringify(resetMessages));
        // Éviter le re-render brutal, laisser le state se mettre à jour naturellement
      } else {
        localStorage.setItem(key, JSON.stringify(updated));
      }
    } catch (error) {
      console.warn('Error saving to localStorage:', error);
    }
  }, [getStorageKey]);

  const loadFromLocalStorage = useCallback(() => {
    // Only load on client side
    if (typeof window === 'undefined') {
      return;
    }
    
    const key = getStorageKey;
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const history = JSON.parse(stored);
        setMessages(history.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        })));
      }
    } catch (error) {
      console.warn('Error loading from localStorage:', error);
    }
  }, [getStorageKey]);

  const sendMessage = useCallback(() => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    saveToLocalStorage(userMessage);
    setIsLoading(true);
    
    // If WebSocket is not connected, show an error message
    if (!socket || !sessionId || !isConnected) {
      const errorMessage: Message = {
        id: Date.now().toString(),
        type: 'assistant',
        content: 'Sorry, I\'m currently offline. The AI service is not available at the moment. Please try again later.',
        timestamp: new Date()
      };
      
      setTimeout(() => {
        setMessages(prev => [...prev, errorMessage]);
        saveToLocalStorage(errorMessage);
        setIsLoading(false);
      }, 1000); // Simulate a response delay
    } else {
      // Active connection, send the message
      socket.emit('message', {
        session_id: sessionId,
        text: inputMessage,
        historic: true
      });
    }

    setInputMessage('');
  }, [inputMessage, socket, sessionId, isLoading, isConnected, saveToLocalStorage]);

  // Définir les fonctions avant les useEffect qui les utilisent
  const loadAIContext = async () => {
    try {
      setIsLoadingContext(true);
      setHasError(false);
      
      const response = await fetch(`/api/v1/ai/context/${courseId}`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const contextData = await response.json();
        setAiContext(contextData);
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      console.warn('Failed to load AI context:', error);
      setHasError(true);
      
      // Fallback context
      setAiContext({
        course: { title: 'Course', languageTaught: 'English', level: 'Beginner', type: 'Language' },
        learner: { name: 'Learner' },
        progress: { overallProgress: 0, completedLessons: 0, totalLessons: 1 },
        teachingContext: 'General learning context'
      });
    } finally {
      setIsLoadingContext(false);
    }
  };

  const connectToAI = () => {
    if (socket) {
      socket.disconnect();
    }

    // Check if we're in a browser before connecting
    if (typeof window === 'undefined') {
      return;
    }

    // Identify the unique tab
    const tabId = window.sessionStorage.getItem('tabId') || `tab_${Date.now()}`;
    window.sessionStorage.setItem('tabId', tabId);

    // Use the AI bot URL from environment or fallback to staging
    const aiBotUrl = process.env.NEXT_PUBLIC_AI_BOT_URL || 'https://ai.staging.openkola.com';
    
    console.log('🔗 AI Bot URL from env:', process.env.NEXT_PUBLIC_AI_BOT_URL);
    console.log('🔗 Using AI Bot URL:', aiBotUrl);
    
    const newSocket = io(aiBotUrl, {
      transports: ['polling', 'websocket'],
      timeout: 10000,
      forceNew: true,
      upgrade: true,
      withCredentials: false, // Allow cross-origin without credentials
      query: {
        tabId: tabId,
        courseId: courseId,
        userId: userId
      }
    });

    newSocket.on('connect', () => {
      console.log('✅ WebSocket connected to:', aiBotUrl);
      console.log('📤 Sending login event...');
      // Don't set connected yet, wait for login success
      newSocket.emit('login');
      
      // Set a timeout for login response
      const loginTimeout = setTimeout(() => {
        if (!sessionId) {
          console.warn('⏱️ Login timeout - no response from server after 5 seconds');
          console.log('Consider the connection as working anyway for testing');
          setIsConnected(true); // Consider connected even without login_success for now
          setSessionId('temp-session-' + Date.now());
        }
      }, 5000);
      
      // Clear timeout when login succeeds
      newSocket.once('login_success', () => {
        clearTimeout(loginTimeout);
      });
    });

    newSocket.on('connect_error', (error) => {
      console.warn('WebSocket connection failed:', error.message);
      console.warn('Attempted URL:', aiBotUrl);
      setIsConnected(false);
      
      // Show user-friendly message about the connection issue
      if (!hasLocalHistory()) {
        const offlineMessage: Message = {
          id: Date.now().toString(),
          type: 'assistant',
          content: 'AI Assistant is currently offline. The service may be unavailable or blocked by your network. You can still browse the course content.',
          timestamp: new Date()
        };
        setMessages([offlineMessage]);
      }
    });

    // Debug: Listen to all events
    newSocket.onAny((eventName, ...args) => {
      console.log('📥 Received event:', eventName, args);
    });

    newSocket.on('login_success', (data: any) => {
      console.log('✅ Login successful, session_id:', data.session_id);
      setSessionId(data.session_id);
      setIsConnected(true); // Now we're truly connected

      if (aiContext) {
        console.log('📤 Sending full course context...');
        // Send full context object, not just teachingContext string
        newSocket.emit('context', {
          session_id: data.session_id,
          context: {
            course: aiContext.course,
            learner: aiContext.learner,
            progress: aiContext.progress,
            strugglingAreas: aiContext.strugglingAreas,
            teachingContext: aiContext.teachingContext,
            // Add explicit targetLanguage and level for AI processing
            targetLanguage: aiContext.course?.languageTaught || 'lingala',
            level: aiContext.course?.level || 'A1'
          }
        });
      }
    });

    newSocket.on('context_updated', (data: any) => {
      console.log('Context updated successfully');
    });

    // Handle login error if server sends it
    newSocket.on('login_error', (data: any) => {
      console.error('Login error:', data);
      setIsConnected(false);
    });

    // Handle any error event
    newSocket.on('error', (error: any) => {
      console.error('Socket error:', error);
      setIsConnected(false);
    });

    // Load existing history immediately
    loadFromLocalStorage();
    
    // Add a welcome message only if there's no history
    if (!hasLocalHistory() && aiContext) {
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        type: 'assistant',
        content: generateWelcomeMessage(aiContext),
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
      saveToLocalStorage(welcomeMessage);
    }

    newSocket.on('message_response', (data: any) => {
      const aiMessage: Message = {
        id: Date.now().toString(),
        type: 'assistant',
        content: data.response || 'Sorry, I couldn\'t generate a response.',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
      setIsLoading(false);
      saveToLocalStorage(aiMessage);
    });

    newSocket.on('error', (data: any) => {
      setIsLoading(false);
      
      const errorMessage: Message = {
        id: Date.now().toString(),
        type: 'assistant',
        content: `Error: ${data.error || 'Unknown error'}`,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
      saveToLocalStorage(errorMessage);
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    setSocket(newSocket);
  };

  const generateWelcomeMessage = (aiContext: AIContext): string => {
    // Message simple pour le catalog
    if (aiContext.course.title === 'Course' || courseId === 'catalog') {
      return `Hello! I'm your AI course discovery assistant. I can help you:

• Find courses matching your interests
• Recommend learning paths
• Answer questions about African languages
• Suggest difficulty levels

What can I help you with today?`;
    }
    
    // Welcome message for a specific course with personalized context
    const courseName = aiContext.course.title;
    const language = aiContext.course.languageTaught;
    const level = aiContext.course.level?.toLowerCase();
    
    return `Hello! I'm your AI assistant for "${courseName}".

I'm here to help you learn ${language} at the ${level} level. I can:

• Answer questions about lessons and vocabulary
• Help with pronunciation and grammar
• Provide cultural context and insights
• Suggest additional practice exercises

What would you like to learn about today?`;
  };

  // All useEffect hooks must be defined before the conditional return
  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      loadAIContext();
    }
  }, [courseId]);

  useEffect(() => {
    if (aiContext && !isLoadingContext && typeof window !== 'undefined') {
      // Delay to avoid conflicts during multiple openings
      const timer = setTimeout(() => {
        connectToAI();
      }, Math.random() * 1000 + 500); // Random delay between 500ms and 1.5s
      
      return () => clearTimeout(timer);
    }
  }, [aiContext, isLoadingContext]);

  useEffect(() => {
    // Cleanup function for proper disconnection
    const cleanup = () => {
      if (socket && sessionId) {
        socket.emit('logout', { session_id: sessionId });
        socket.disconnect();
      }
    };

    // Handle close/navigation events
    const handleBeforeUnload = () => {
      cleanup();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        // Don't close the connection, just pause it
        if (socket) {
          socket.disconnect();
        }
      } else if (document.visibilityState === 'visible' && aiContext && !socket?.connected) {
        // Reconnect when the tab becomes visible again
        connectToAI();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', handleBeforeUnload);
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      cleanup();
      if (typeof window !== 'undefined') {
        window.removeEventListener('beforeunload', handleBeforeUnload);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
    };
  }, [socket, sessionId, aiContext]);

  useEffect(() => {
    if (typeof window !== 'undefined' && messagesEndRef.current) {
      // Use requestAnimationFrame to avoid performance issues
      requestAnimationFrame(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }, [messages]);
  
  // Don't render the component server-side - maintain hook consistency
  if (!isMounted) {
    return (
      <div className="fixed right-0 top-16 w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col h-[calc(100vh-4rem)] z-10 font-mono">
        <div className="p-4 flex items-center justify-center h-full">
          <div className="text-center text-gray-500 dark:text-gray-400">
            <div className="w-6 h-6 border-2 border-gray-300 dark:border-gray-600 border-t-green-500 rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm font-mono">Loading AI Assistant...</p>
          </div>
        </div>
      </div>
    );
  }

  // Global error handling
  if (hasError && !aiContext) {
    return (
      <div className="fixed right-0 top-16 w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col h-[calc(100vh-4rem)] z-10 font-mono">
        <div className="p-4 flex items-center justify-center h-full">
          <div className="text-center text-gray-500 dark:text-gray-400">
            <p className="text-sm font-mono">AI Assistant temporarily unavailable</p>
            <button 
              onClick={() => { setHasError(false); loadAIContext(); }}
              className="mt-2 px-3 py-1 bg-green-500 text-white rounded text-xs font-mono hover:bg-green-600"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed right-0 top-16 w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col h-[calc(100vh-4rem)] z-10 font-mono">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <h3 className="font-bold text-gray-900 dark:text-white text-sm font-mono">
            OpenKola AI
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-400 font-mono">
            Course Discovery Assistant
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-800">
        {isLoadingContext && (
          <div className="flex justify-center items-center h-full">
            <div className="text-center">
              <div className="w-6 h-6 border-2 border-gray-300 dark:border-gray-600 border-t-green-500 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-mono">Loading...</p>
            </div>
          </div>
        )}

        {!isLoadingContext && messages.map((message) => (
          <div key={message.id} className="mb-6">
            {message.type === 'assistant' ? (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-medium">AI</span>
                  </div>
                  <span className="text-gray-600 dark:text-gray-400 text-xs font-mono">
                    AI • {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <div className="bg-white dark:bg-gray-700 rounded-lg px-3 py-2 shadow-sm border border-gray-200 dark:border-gray-600">
                  <div className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed font-mono text-xs">{message.content}</div>
                </div>
              </div>
            ) : (
              <div className="flex justify-end">
                <div className="max-w-[80%]">
                  <div className="flex items-center gap-2 mb-2 justify-end">
                    <span className="text-gray-600 dark:text-gray-400 text-xs font-mono">
                      You • {message.timestamp.toLocaleTimeString()}
                    </span>
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-medium">U</span>
                    </div>
                  </div>
                  <div className="bg-blue-500 rounded-lg px-3 py-2 text-white">
                    <div className="whitespace-pre-wrap leading-relaxed font-mono text-xs">{message.content}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-medium">AI</span>
              </div>
              <span className="text-gray-600 dark:text-gray-400 text-xs font-mono">AI is typing...</span>
            </div>
            <div className="bg-white dark:bg-gray-700 rounded-lg px-4 py-3 shadow-sm border border-gray-200 dark:border-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask me anything..."
            className="flex-1 px-2 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 font-mono"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="px-3 py-2 bg-green-500 text-white rounded-lg font-medium text-xs hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-mono"
          >
            {isLoading ? 'Sending...' : !isConnected ? 'Offline' : 'Send'}
          </button>
        </form>
        
        <div className="flex items-center justify-center mt-3 text-xs text-gray-500 dark:text-gray-400">
          <span className="font-mono">
            {isConnected ? (
              <>
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Online • AI responses may vary
              </>
            ) : (
              <>
                <span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                Offline • Limited functionality
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}