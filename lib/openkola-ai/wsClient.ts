import { useEffect, useRef, useCallback } from 'react';
import { useChatStore } from './store';
import { AssistantPayload, Message } from './types';
import { useI18n } from '@/contexts/i18n-context';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL as string;

export function useWs(sessionId: string | null) {
  const wsRef = useRef<WebSocket | null>(null);
  const updateWsStatus = useChatStore(s => s.updateWsStatus);
  const addAssistantMessage = useChatStore(s => s.addAssistantMessage);
  const setMessages = useChatStore(s => s.setMessages);
  const getActive = useChatStore(s => s.getActive);
  const attachCourse = useChatStore(s => s.attachCourse);
  const { locale } = useI18n();

  // connect
  useEffect(() => {
    if (!WS_URL) return;
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;
    updateWsStatus('connecting');

    ws.onopen = () => updateWsStatus('connected');
    ws.onerror = () => updateWsStatus('error');
    ws.onclose = () => updateWsStatus('idle');

    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        const active = getActive();
        if (!active) return;
        switch (msg.type) {
          case 'hello':
            break;
          case 'status':
            if (msg.value === 'thinking') updateWsStatus('thinking');
            if (msg.value === 'done') updateWsStatus('connected');
            break;
          case 'assistant_message': {
            const payload: AssistantPayload = msg.data;
            addAssistantMessage(active.id, payload);
            // sync course progress if present
            const c = payload?.stateDelta?.course;
            if (active.courseContext && c) {
              attachCourse(active.id, {
                ...active.courseContext,
                step: c.step, totalSteps: c.totalSteps
              });
            }
            break;
          }
          case 'history_snapshot': {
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
              return { id: String(Math.random()), role: 'user', text: it.text || '', createdAt: it.ts || Date.now(), status: 'sent' };
            });
            setMessages(active.id, messages);
            break;
          }
          case 'course_set_ok':
          case 'course_snapshot':
          case 'course_cleared':
          default:
            break;
        }
      } catch {}
    };

    return () => ws.close();
  }, [updateWsStatus, getActive]);

  const sendJSON = useCallback((o: any) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    console.log('[WS-CLIENT] Sending message:', JSON.stringify(o));
    wsRef.current.send(JSON.stringify(o));
  }, []);

  const sendUserMessage = useCallback((message: string, ragContext = '') => {
    if (!sessionId) return;
    sendJSON({ 
      type: 'user_message', 
      sessionId, 
      message, 
      ragContext,
      preferredLanguage: locale // Ajout de la langue de préférence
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

  return { sendUserMessage, requestHistory, clearHistory, setCourseContext: setCourse, clearCourse, getCourse };
}