import { useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useChatStore } from './store';
import { AssistantPayload, Message, Exercise } from './types';
import { useI18n } from '@/contexts/i18n-context';

// Utility function for unique IDs
function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now()}`;
}

// Exercise evaluation result type
export type ExerciseResult = {
  correct: boolean;
  score: number;
  feedback: string;
  correctAnswer: string;
  explanation: string;
  encouragement: string;
};

// Callback registry for exercise results
type ExerciseResultCallback = (result: ExerciseResult) => void;
let exerciseResultCallback: ExerciseResultCallback | null = null;

export function setExerciseResultCallback(callback: ExerciseResultCallback | null) {
  exerciseResultCallback = callback;
}

// Socket.io URL (uses http:// not ws://)
const WS_URL = process.env.NEXT_PUBLIC_WS_URL?.replace('ws://', 'http://').replace('wss://', 'https://')
  || 'http://localhost:8080';

// Configuration
const RESPONSE_TIMEOUT_MS = 30000; // 30 seconds timeout for AI response
const RECONNECT_MAX_ATTEMPTS = 15;
const CONNECTION_TIMEOUT_MS = 10000; // 10 seconds to establish connection

// Singleton Socket.io connection
let socketInstance: Socket | null = null;
let wsStatus: 'idle' | 'connecting' | 'connected' | 'error' = 'idle';
let activeHookCount = 0; // Track how many hooks are using the socket
let currentSessionId: string | null = null;
let responseTimeoutId: NodeJS.Timeout | null = null;
let connectionAttempts = 0;

// Clear response timeout
function clearResponseTimeout() {
  if (responseTimeoutId) {
    clearTimeout(responseTimeoutId);
    responseTimeoutId = null;
  }
}

// Set response timeout
function setResponseTimeout(onTimeout: () => void) {
  clearResponseTimeout();
  responseTimeoutId = setTimeout(() => {
    console.warn('[SOCKET-CLIENT] Response timeout - AI took too long');
    onTimeout();
  }, RESPONSE_TIMEOUT_MS);
}

// Handle Socket.io message_response (from backend)
function handleMessageResponse(data: any) {
  // Clear timeout since we got a response
  clearResponseTimeout();

  const store = useChatStore.getState();
  const active = store.getActive();

  if (!active) {
    console.warn('[SOCKET-CLIENT] No active conversation for message_response');
    return;
  }

  console.log('[SOCKET-CLIENT] 📩 message_response:', data);

  const payload: AssistantPayload = {
    say: data.response || '',
    quickReplies: data.quickReplies || [],
    coachJSON: data.coachJSON || null,
    stateDelta: data.stateDelta || null
  };

  store.addAssistantMessage(active.id, payload);
  store.updateWsStatus('connected');

  // Update course context if provided
  const c = payload?.stateDelta?.course;
  if (active.courseContext && c) {
    store.attachCourse(active.id, {
      ...active.courseContext,
      step: c.step,
      totalSteps: c.totalSteps
    });
  }
}

// Handle session_history (from backend)
function handleSessionHistory(data: any) {
  const store = useChatStore.getState();
  const active = store.getActive();

  if (!active) {
    console.warn('[SOCKET-CLIENT] No active conversation for session_history');
    return;
  }

  console.log('[SOCKET-CLIENT] 📩 session_history:', data.count, 'messages');

  const messages: Message[] = (data.history || []).map((it: any) => {
    if (it.role === 'assistant') {
      return {
        id: uid('msg'),
        role: 'assistant' as const,
        text: it.say || '',
        payload: { say: it.say, stateDelta: it.stateDelta, coachJSON: it.coachJSON },
        createdAt: it.ts || Date.now(),
        status: 'sent' as const
      };
    }
    return {
      id: uid('msg'),
      role: 'user' as const,
      text: it.text || '',
      createdAt: it.ts || Date.now(),
      status: 'sent' as const
    };
  });

  store.setMessages(active.id, messages);
}

function getSocket(): Socket | null {
  if (typeof window === 'undefined') return null;

  // Return existing connection if available
  if (socketInstance?.connected) {
    return socketInstance;
  }

  // Don't reconnect if already connecting
  if (wsStatus === 'connecting') {
    return socketInstance;
  }

  console.log('[SOCKET-CLIENT] Creating new Socket.io connection to:', WS_URL);
  wsStatus = 'connecting';

  try {
    socketInstance = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: RECONNECT_MAX_ATTEMPTS,
      timeout: CONNECTION_TIMEOUT_MS
    });

    socketInstance.on('connect', () => {
      console.log('[SOCKET-CLIENT] ✅ Connected, socket id:', socketInstance?.id);
      wsStatus = 'connected';
      connectionAttempts = 0; // Reset on successful connection
      useChatStore.getState().updateWsStatus('connected');

      // Login with session info
      if (currentSessionId) {
        socketInstance?.emit('login', {
          userId: currentSessionId,
          courseId: 'general'
        });
      }
    });

    socketInstance.on('connect_error', (error) => {
      connectionAttempts++;
      console.error('[SOCKET-CLIENT] ❌ Connection error (attempt', connectionAttempts, '):', error.message);
      wsStatus = 'error';
      const store = useChatStore.getState();
      store.updateWsStatus('error');

      // Only show toast on first few attempts to avoid spam
      if (connectionAttempts <= 3) {
        store.addToast('error', 'Connection failed. Retrying...', 4000);
      } else if (connectionAttempts === RECONNECT_MAX_ATTEMPTS) {
        store.addToast('error', 'Unable to connect to AI server. Please try again later.', 6000);
      }
    });

    socketInstance.on('reconnect', (attemptNumber: number) => {
      console.log('[SOCKET-CLIENT] ♻️ Reconnected after', attemptNumber, 'attempts');
      connectionAttempts = 0;
      useChatStore.getState().addToast('info', 'Reconnected to AI server', 2000);
    });

    socketInstance.on('reconnect_failed', () => {
      console.error('[SOCKET-CLIENT] ❌ Reconnection failed after max attempts');
      wsStatus = 'error';
      useChatStore.getState().addToast('error', 'Connection lost. Please refresh the page.', 0);
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('[SOCKET-CLIENT] Disconnected:', reason);
      wsStatus = 'idle';
      useChatStore.getState().updateWsStatus('idle');
    });

    // Handle backend events
    socketInstance.on('login_success', (data) => {
      console.log('[SOCKET-CLIENT] ✅ Login success:', data.session_id);
      currentSessionId = data.session_id;
    });

    socketInstance.on('message_response', handleMessageResponse);
    socketInstance.on('session_history', handleSessionHistory);

    socketInstance.on('context_updated', (data) => {
      console.log('[SOCKET-CLIENT] Context updated:', data);
    });

    socketInstance.on('error', (error) => {
      console.error('[SOCKET-CLIENT] Server error:', error);
      useChatStore.getState().addToast('error', 'An error occurred with the AI server');
    });

    // Handle exercise evaluation results
    socketInstance.on('exercise_result', (data) => {
      console.log('[SOCKET-CLIENT] 📩 exercise_result:', data);
      if (exerciseResultCallback) {
        exerciseResultCallback({
          correct: data.correct,
          score: data.score,
          feedback: data.feedback || '',
          correctAnswer: data.correctAnswer || '',
          explanation: data.explanation || '',
          encouragement: data.encouragement || ''
        });
      }
    });

    return socketInstance;
  } catch (e) {
    console.error('[SOCKET-CLIENT] Failed to create Socket:', e);
    wsStatus = 'error';
    useChatStore.getState().updateWsStatus('error');
    return null;
  }
}

export function useWs(sessionId: string | null) {
  const { locale } = useI18n();
  const initializedRef = useRef(false);

  // Initialize connection on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (initializedRef.current) return;

    initializedRef.current = true;
    activeHookCount++;
    currentSessionId = sessionId;
    getSocket();

    // Cleanup on unmount
    return () => {
      activeHookCount--;
      // Don't disconnect socket - keep it alive for reconnection
      // Just track that this hook is no longer active
    };
  }, []);

  // Update sessionId when it changes
  useEffect(() => {
    if (sessionId) {
      currentSessionId = sessionId;
      // Login if socket is already connected
      if (socketInstance?.connected) {
        socketInstance.emit('login', {
          userId: sessionId,
          courseId: 'general'
        });
      }
    }
  }, [sessionId]);

  const sendUserMessage = useCallback((message: string, ragContext = '') => {
    const socket = getSocket();
    if (!socket?.connected) {
      console.warn('[SOCKET-CLIENT] Cannot send - not connected');
      useChatStore.getState().addToast('warning', 'Not connected. Please wait...');
      return;
    }
    if (!sessionId) return;

    console.log('[SOCKET-CLIENT] 📤 Sending message:', message.substring(0, 50));

    const store = useChatStore.getState();

    // Update status to thinking
    store.updateWsStatus('thinking');

    // Set response timeout
    setResponseTimeout(() => {
      store.updateWsStatus('error');
      store.addToast('warning', 'Response taking longer than expected. Please try again.', 5000);
    });

    // Send message using Socket.io event format expected by backend
    socket.emit('message', {
      session_id: currentSessionId || sessionId,
      text: message,
      language: locale,
      response_language: locale
    });
  }, [sessionId, locale]);

  const requestHistory = useCallback(() => {
    const socket = getSocket();
    if (!socket?.connected || !sessionId) return;

    console.log('[SOCKET-CLIENT] 📤 Requesting history');
    socket.emit('get_session_history', {
      session_id: currentSessionId || sessionId,
      limit: 50
    });
  }, [sessionId]);

  const clearHistory = useCallback(() => {
    const socket = getSocket();
    if (!socket?.connected || !sessionId) return;

    console.log('[SOCKET-CLIENT] 📤 Clearing history');
    socket.emit('clear_history', {
      session_id: currentSessionId || sessionId
    });
  }, [sessionId]);

  const setCourse = useCallback((courseContext: any) => {
    const socket = getSocket();
    if (!socket?.connected || !sessionId) return;

    console.log('[SOCKET-CLIENT] 📤 Setting course context:', courseContext);
    socket.emit('update_context', {
      session_id: currentSessionId || sessionId,
      courseContext
    });
  }, [sessionId]);

  const clearCourse = useCallback(() => {
    const socket = getSocket();
    if (!socket?.connected || !sessionId) return;

    console.log('[SOCKET-CLIENT] 📤 Clearing course');
    socket.emit('update_context', {
      session_id: currentSessionId || sessionId,
      courseContext: null
    });
  }, [sessionId]);

  const getCourse = useCallback(() => {
    // Course context is managed client-side via store
    console.log('[SOCKET-CLIENT] Course context is managed locally');
  }, []);

  const evaluateExercise = useCallback((
    exercise: Exercise,
    userAnswer: string,
    exerciseType: 'recognition' | 'production'
  ) => {
    const socket = getSocket();
    if (!socket?.connected) {
      console.warn('[SOCKET-CLIENT] Cannot evaluate - not connected');
      return;
    }
    if (!sessionId) return;

    console.log('[SOCKET-CLIENT] 📤 Evaluating exercise:', exerciseType, userAnswer);

    socket.emit('evaluate_exercise', {
      session_id: currentSessionId || sessionId,
      exercise,
      userAnswer,
      exerciseType,
      language: locale
    });
  }, [sessionId, locale]);

  return {
    sendUserMessage,
    requestHistory,
    clearHistory,
    setCourseContext: setCourse,
    clearCourse,
    getCourse,
    evaluateExercise
  };
}
