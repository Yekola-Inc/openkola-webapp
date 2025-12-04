"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { Message, ChatContext, ConnectionStatus } from '../types';
import LanguageCoachWebSocket, { ChatMessage, ConnectionStatus as WSConnectionStatus, AudioQualityWarning } from '@/lib/services/language-coach-websocket';

interface UseWebSocketOptions {
  apiUrl?: string;
  context: ChatContext;
  onMessage?: (message: Message) => void;
  onError?: (error: string) => void;
  onAudioQualityWarning?: (warning: AudioQualityWarning) => void;
  onAudioQualityFeedback?: (feedback: any) => void;
  autoConnect?: boolean;
  reconnectAttempts?: number;
  timeout?: number;
}

export function useWebSocket({
  apiUrl = process.env.NEXT_PUBLIC_AI_BOT_URL || 'http://localhost:3003',
  context,
  onMessage,
  onError,
  onAudioQualityWarning,
  onAudioQualityFeedback,
  autoConnect = true,
  reconnectAttempts = 3,
  timeout = 10000
}: UseWebSocketOptions) {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    isConnected: false,
    isConnecting: false
  });
  
  const wsClientRef = useRef<LanguageCoachWebSocket | null>(null);
  const reconnectCountRef = useRef(0);

  const connect = useCallback(async () => {
    if (wsClientRef.current?.connectionStatus.isConnected) {
      console.log('🔄 [DEBUG] Already connected, but checking if reconnection needed for callback updates');
      // Force reconnection if callback has changed
      if (wsClientRef.current) {
        wsClientRef.current.disconnect();
        wsClientRef.current = null;
      }
    }

    setConnectionStatus({ isConnected: false, isConnecting: true });
    console.log('🔗 Connecting to OpenKola AI Mock:', apiUrl);
    console.log('🔍 [DEBUG] onAudioQualityWarning callback available during connection:', !!onAudioQualityWarning);

    // Create a new WebSocket Language Coach instance
    const wsClient = new LanguageCoachWebSocket({
      userId: context.userId,
      courseId: context.courseId || 'general',
      conversationId: context.conversationId
    });

    // Gérer les messages
    wsClient.onMessage((message: ChatMessage) => {
      const convertedMessage: Message = {
        id: message.id,
        type: message.role === 'assistant' ? 'assistant' : message.role === 'user' ? 'user' : 'system',
        content: message.content,
        timestamp: message.timestamp,
        metadata: message.metadata,
        isStreaming: message.role === 'assistant' // Activer l'effet typewriter pour les réponses IA
      };
      
      onMessage?.(convertedMessage);
    });

    // Gérer les changements de connexion
    wsClient.onConnectionChange((status: WSConnectionStatus) => {
      setConnectionStatus({
        isConnected: status.isConnected,
        isConnecting: false,
        error: status.error,
        sessionId: status.sessionId
      });
      
      if (status.isConnected) {
        reconnectCountRef.current = 0; // Reset retry count on success
      }
    });

    // Gérer les erreurs
    wsClient.onError((error: string) => {
      console.error('❌ WebSocket error:', error);
      setConnectionStatus({ 
        isConnected: false, 
        isConnecting: false, 
        error 
      });
      
      // Only show error message on first attempt or last retry
      if (reconnectCountRef.current === 0 || reconnectCountRef.current >= reconnectAttempts - 1) {
        onError?.(error);
      }
      
      // Retry connection
      if (reconnectCountRef.current < reconnectAttempts) {
        reconnectCountRef.current++;
        console.log(`🔄 Retrying connection (${reconnectCountRef.current}/${reconnectAttempts})`);
        setTimeout(() => {
          connect();
        }, 2000 * reconnectCountRef.current);
      }
    });

    // Gérer les warnings de qualité audio
    wsClient.onAudioQualityWarning((warning: AudioQualityWarning) => {
      console.log('⚠️ [HOOK] Audio quality warning received in hook:', warning);
      console.log('⚠️ [HOOK] onAudioQualityWarning callback exists:', !!onAudioQualityWarning);
      console.log('⚠️ [HOOK] onAudioQualityFeedback callback exists:', !!onAudioQualityFeedback);
      
      // Try onAudioQualityWarning first (new format)
      if (onAudioQualityWarning) {
        console.log('⚠️ [HOOK] Calling onAudioQualityWarning callback');
        onAudioQualityWarning(warning);
        console.log('⚠️ [HOOK] onAudioQualityWarning callback called successfully');
      } 
      // Fallback to onAudioQualityFeedback (old format) 
      else if (onAudioQualityFeedback) {
        console.log('⚠️ [HOOK] Calling onAudioQualityFeedback callback (legacy)');
        onAudioQualityFeedback({
          quality: warning.quality,
          feedback: warning.feedback,
          suggestions: warning.suggestions
        });
        console.log('⚠️ [HOOK] onAudioQualityFeedback callback called successfully');
      } 
      else {
        console.error('⚠️ [HOOK] No audio quality callback provided!');
      }
    });

    wsClientRef.current = wsClient;
    
    // Tenter la connexion
    try {
      const connected = await wsClient.connect();
      if (!connected) {
        throw new Error('Failed to establish connection');
      }
    } catch (error) {
      console.error('❌ Connection failed:', error);
      setConnectionStatus({ 
        isConnected: false, 
        isConnecting: false, 
        error: 'Failed to connect' 
      });
    }
  }, [apiUrl, context, onMessage, onError, onAudioQualityWarning, onAudioQualityFeedback, reconnectAttempts]);

  const disconnect = useCallback(() => {
    if (wsClientRef.current) {
      console.log('🔌 Disconnecting WebSocket');
      wsClientRef.current.disconnect();
      wsClientRef.current = null;
    }
    
    setConnectionStatus({ isConnected: false, isConnecting: false });
  }, []);

  const sendMessage = useCallback((content: string, conversationHistory?: any[], ragContext?: string) => {
    if (!wsClientRef.current?.connectionStatus.isConnected) {
      onError?.('Not connected to server');
      return false;
    }

    console.log('📤 Sending message:', content);
    console.log('📚 RAG Context provided:', ragContext ? 'Yes (' + ragContext.length + ' chars)' : 'No');

    return wsClientRef.current.sendMessage(content, conversationHistory, ragContext);
  }, [onError]);

  const sendVoiceMessage = useCallback((audioBase64: string, language: string = 'fr', responseLanguage: string = 'fr', conversationHistory?: any[]) => {
    if (!wsClientRef.current?.connectionStatus.isConnected) {
      onError?.('Not connected to server');
      return false;
    }

    console.log('🎤 Sending voice message:', { language, responseLanguage, size: audioBase64.length });
    
    return wsClientRef.current.sendVoiceMessage(audioBase64, language, responseLanguage, conversationHistory);
  }, [onError]);

  const retry = useCallback(() => {
    reconnectCountRef.current = 0;
    disconnect();
    setTimeout(() => connect(), 1000);
  }, [connect, disconnect]);

  // Auto-connect on mount and cleanup on unmount
  useEffect(() => {
    let connectTimer: NodeJS.Timeout;
    let mounted = true;
    
    if (autoConnect && typeof window !== 'undefined') {
      // Use a timer to avoid immediate execution that might cause loops
      connectTimer = setTimeout(() => {
        // Only connect if we haven't already and component is still mounted
        if (mounted && !wsClientRef.current) {
          connect();
        }
      }, 100);
    }

    return () => {
      mounted = false;
      
      // Clean up timer
      if (connectTimer) {
        clearTimeout(connectTimer);
      }
      
      // Clean up on unmount
      if (wsClientRef.current) {
        console.log('🔌 Disconnecting WebSocket (cleanup)');
        wsClientRef.current.disconnect();
        wsClientRef.current = null;
      }
    };
     
  }, []); // Empty dependency array - only run on mount/unmount

  // Update context when it changes
  useEffect(() => {
    if (wsClientRef.current?.connectionStatus.isConnected && context.courseId) {
      console.log('📝 Context updated for course:', context.courseId);
      wsClientRef.current.updateContext({
        userId: context.userId,
        courseId: context.courseId
      });
    }
  }, [context.courseId, context.userId]);

  return {
    connectionStatus,
    connect,
    disconnect,
    sendMessage,
    sendVoiceMessage,
    retry,
    isConnected: connectionStatus.isConnected,
    isConnecting: connectionStatus.isConnecting
  };
}