import { useEffect, useCallback } from 'react';
import { useChatStore } from './store';
import { AssistantPayload, Message } from './types';
import { useI18n } from '@/contexts/i18n-context';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080';

// Singleton WebSocket connection
let wsInstance: WebSocket | null = null;
let wsStatus: 'idle' | 'connecting' | 'connected' | 'error' = 'idle';
let pingInterval: ReturnType<typeof setInterval> | null = null;
let isInitialized = false;

function clearTimers() {
  if (pingInterval) {
    clearInterval(pingInterval);
    pingInterval = null;
  }
}

function startPing() {
  clearTimers();
  // Send ping every 25 seconds to keep connection alive (Cloud Run timeout is 300s)
  pingInterval = setInterval(() => {
    if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
      try {
        wsInstance.send(JSON.stringify({ type: 'ping' }));
      } catch (e) {
        console.warn('[WS-SINGLETON] Ping failed');
      }
    }
  }, 25000);
}

// Global message handler - called ONCE per message at singleton level
function handleGlobalMessage(msg: any) {
  const store = useChatStore.getState();
  const active = store.getActive();

  switch (msg.type) {
    case 'hello':
      console.log('[WS-SINGLETON] Server hello received');
      break;
    case 'pong':
      // Keep-alive pong response - silently ignore
      break;
    case 'status':
      if (msg.value === 'thinking') store.updateWsStatus('thinking');
      if (msg.value === 'done') store.updateWsStatus('connected');
      break;
    case 'assistant_message': {
      if (!active) {
        console.warn('[WS-SINGLETON] No active conversation for assistant_message');
        return;
      }
      const payload: AssistantPayload = msg.data;
      store.addAssistantMessage(active.id, payload);
      const c = payload?.stateDelta?.course;
      if (active.courseContext && c) {
        store.attachCourse(active.id, {
          ...active.courseContext,
          step: c.step, totalSteps: c.totalSteps
        });
      }
      break;
    }
    case 'history_snapshot': {
      if (!active) {
        console.warn('[WS-SINGLETON] No active conversation for history_snapshot');
        return;
      }
      const messages: Message[] = (msg.data || []).map((it: any) => {
        if (it.role === 'assistant') {
          return {
            id: String(Math.random()),
            role: 'assistant',
            text: it.say || '',
            payload: { say: it.say, stateDelta: it.stateDelta },
            createdAt: it.ts || Date.now(),
            status: 'sent'
          };
        }
        return {
          id: String(Math.random()),
          role: 'user',
          text: it.text || '',
          createdAt: it.ts || Date.now(),
          status: 'sent'
        };
      });
      store.setMessages(active.id, messages);
      break;
    }
  }
}

function getWebSocket(): WebSocket | null {
  if (typeof window === 'undefined') return null;

  // Return existing connection if available
  if (wsInstance && (wsInstance.readyState === WebSocket.OPEN || wsInstance.readyState === WebSocket.CONNECTING)) {
    return wsInstance;
  }

  // Don't reconnect if already connecting
  if (wsStatus === 'connecting') {
    return wsInstance;
  }

  console.log('[WS-SINGLETON] Creating new WebSocket connection to:', WS_URL);
  wsStatus = 'connecting';

  try {
    wsInstance = new WebSocket(WS_URL);

    wsInstance.onopen = () => {
      console.log('[WS-SINGLETON] ✅ Connected');
      wsStatus = 'connected';
      useChatStore.getState().updateWsStatus('connected');
      startPing();
    };

    wsInstance.onerror = () => {
      console.error('[WS-SINGLETON] ❌ Connection error');
      wsStatus = 'error';
      useChatStore.getState().updateWsStatus('error');
    };

    wsInstance.onclose = (event) => {
      console.log('[WS-SINGLETON] Closed:', event.code, 'clean:', event.wasClean);
      clearTimers();
      wsStatus = 'idle';
      wsInstance = null;
      useChatStore.getState().updateWsStatus('idle');

      // Auto-reconnect after 3 seconds if closed unexpectedly
      if (!event.wasClean && typeof window !== 'undefined') {
        setTimeout(() => {
          console.log('[WS-SINGLETON] Attempting reconnect...');
          getWebSocket();
        }, 3000);
      }
    };

    wsInstance.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        console.log('[WS-SINGLETON] 📩 Message:', msg.type);
        // Handle message ONCE at singleton level
        handleGlobalMessage(msg);
      } catch (e) {
        console.error('[WS-SINGLETON] Failed to parse message:', e);
      }
    };

    return wsInstance;
  } catch (e) {
    console.error('[WS-SINGLETON] Failed to create WebSocket:', e);
    wsStatus = 'error';
    useChatStore.getState().updateWsStatus('error');
    return null;
  }
}

export function useWs(sessionId: string | null) {
  const { locale } = useI18n();

  // Initialize connection on mount (only once globally)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isInitialized) return;

    isInitialized = true;
    getWebSocket();
  }, []);

  const sendJSON = useCallback((o: any) => {
    const ws = getWebSocket();
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.warn('[WS-CLIENT] Cannot send - not connected');
      return;
    }
    ws.send(JSON.stringify(o));
  }, []);

  const sendUserMessage = useCallback((message: string, ragContext = '') => {
    if (!sessionId) return;
    sendJSON({
      type: 'user_message',
      sessionId,
      message,
      ragContext,
      preferredLanguage: locale
    });
  }, [sendJSON, sessionId, locale]);

  const requestHistory = useCallback(() => {
    if (!sessionId) return;
    sendJSON({ type: 'history_get', sessionId });
  }, [sendJSON, sessionId]);

  const clearHistory = useCallback(() => {
    if (!sessionId) return;
    sendJSON({ type: 'history_clear', sessionId });
  }, [sendJSON, sessionId]);

  const setCourse = useCallback((courseContext: any) => {
    if (!sessionId) return;
    sendJSON({ type: 'course_set', sessionId, courseContext });
  }, [sendJSON, sessionId]);

  const clearCourse = useCallback(() => {
    if (!sessionId) return;
    sendJSON({ type: 'course_clear', sessionId });
  }, [sendJSON, sessionId]);

  const getCourse = useCallback(() => {
    if (!sessionId) return;
    sendJSON({ type: 'course_get', sessionId });
  }, [sendJSON, sessionId]);

  return {
    sendUserMessage,
    requestHistory,
    clearHistory,
    setCourseContext: setCourse,
    clearCourse,
    getCourse
  };
}
