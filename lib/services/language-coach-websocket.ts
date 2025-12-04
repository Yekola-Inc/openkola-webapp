// Service Socket.io pour l'API Language Coach
import { io, Socket } from 'socket.io-client';

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  metadata?: any;
}

interface ChatContext {
  userId: string;
  courseId?: string;
  conversationId?: string;
}

interface ConnectionStatus {
  isConnected: boolean;
  sessionId?: string;
  error?: string;
}

interface AudioQualityWarning {
  quality: string;
  feedback: string;
  suggestions: string[];
}

class LanguageCoachWebSocket {
  private socket: Socket | null = null;
  private isConnected = false;
  private context: ChatContext;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private sessionId: string = '';

  private messageCallbacks: ((message: ChatMessage) => void)[] = [];
  private connectionCallbacks: ((status: ConnectionStatus) => void)[] = [];
  private errorCallbacks: ((error: string) => void)[] = [];
  private warningCallbacks: ((warning: AudioQualityWarning) => void)[] = [];

  constructor(context: ChatContext) {
    this.context = context;
    this.sessionId = `${context.userId}_${context.courseId || 'general'}`;
  }

  async connect(): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        // URL du serveur Socket.io
        const socketUrl = process.env.NEXT_PUBLIC_LANGUAGE_COACH_URL || 'http://localhost:8080';

        console.log('🔗 Connecting to Language Coach API (Socket.io):', socketUrl);

        this.socket = io(socketUrl, {
          transports: ['websocket'],
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: 2000,
        });

        this.socket.on('connect', () => {
          console.log('✅ Socket.io connected to Language Coach API');
          this.isConnected = true;
          this.reconnectAttempts = 0;

          // Envoyer l'événement de login
          this.socket?.emit('login', { sessionId: this.sessionId });
        });

        this.socket.on('login_success', (data: any) => {
          console.log('✅ Login success:', data);
          this.sessionId = data.sessionId || this.sessionId;
          this.notifyConnectionChange();
          resolve(true);
        });

        this.socket.on('message_response', (data: any) => {
          console.log('📨 Received message_response:', data);
          this.handleAssistantMessage(data);
        });

        this.socket.on('status', (data: any) => {
          console.log('📊 Status:', data.value || data);
        });

        this.socket.on('error', (data: any) => {
          console.error('❌ Server error:', data);
          this.handleError(data.error || data.message || 'Unknown error');
        });

        this.socket.on('disconnect', (reason: string) => {
          console.log('🔴 Socket.io disconnected:', reason);
          this.isConnected = false;
          this.notifyConnectionChange();

          if (this.reconnectAttempts === 0) {
            resolve(false);
          }
        });

        this.socket.on('connect_error', (error: Error) => {
          console.error('❌ Socket.io connection error:', error.message);
          this.handleError('Connection failed: ' + error.message);

          this.reconnectAttempts++;
          if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            resolve(false);
          }
        });

        // Timeout pour la connexion
        setTimeout(() => {
          if (!this.isConnected) {
            console.log('⏰ Connection timeout');
            resolve(false);
          }
        }, 10000);

      } catch (error) {
        console.error('Error creating Socket.io connection:', error);
        resolve(false);
      }
    });
  }

  private handleAssistantMessage(data: any) {
    console.log('🤖 Processing assistant message:', data);

    // Le serveur envoie { session_id, response, quickReplies, coachJSON, stateDelta }
    // "response" contient le texte de la réponse (ou "say" pour compatibilité)
    const content = data.response || data.say || (data.data && (data.data.response || data.data.say));

    if (!content) {
      console.warn('Invalid coach response - no content found:', data);
      return;
    }

    const message: ChatMessage = {
      id: `assistant_${Date.now()}_${Math.random()}`,
      role: 'assistant',
      content: content,
      timestamp: new Date(),
      metadata: {
        isStreaming: true, // Pour l'effet typewriter
        quickReplies: data.quickReplies || data.data?.quickReplies || [],
        coachJSON: data.coachJSON || data.data?.coachJSON,
        stateDelta: data.stateDelta || data.data?.stateDelta,
        language: data.coachJSON?.language || data.data?.coachJSON?.language,
        exercises: data.coachJSON?.exercises || data.data?.coachJSON?.exercises,
        culturalNote: data.coachJSON?.culturalNote || data.data?.coachJSON?.culturalNote,
        examples: data.coachJSON?.examples || data.data?.coachJSON?.examples
      }
    };

    console.log('✅ Sending assistant message to UI:', message.content.substring(0, 100));
    this.messageCallbacks.forEach(callback => callback(message));
  }

  private handleError(error: string) {
    this.errorCallbacks.forEach(callback => callback(error));
  }

  private notifyConnectionChange() {
    const status: ConnectionStatus = {
      isConnected: this.isConnected,
      sessionId: this.sessionId
    };

    this.connectionCallbacks.forEach(callback => callback(status));
  }

  sendMessage(text: string, conversationHistory?: any[], ragContext?: string): boolean {
    if (!this.isConnected || !this.socket) {
      console.warn('❌ Cannot send message: not connected');
      return false;
    }

    console.log('📤 Sending text message:', text.substring(0, 50));
    console.log('📚 RAG Context available:', ragContext ? 'Yes (' + ragContext.length + ' chars)' : 'No');

    const message = {
      sessionId: this.sessionId,
      message: text,
      ragContext: ragContext || '',
      courseId: this.context.courseId,
      conversationId: this.context.conversationId
    };

    try {
      this.socket.emit('message', message);
      return true;
    } catch (error) {
      console.error('Error sending message:', error);
      return false;
    }
  }

  sendVoiceMessage(audioBase64: string, language: string = 'fr', responseLanguage: string = 'fr', conversationHistory?: any[]): boolean {
    if (!this.isConnected || !this.socket) {
      console.warn('❌ Cannot send voice message: not connected');
      return false;
    }

    console.log('🎤 Sending voice message');

    const message = {
      audioData: audioBase64,
      language: language,
      responseLanguage: responseLanguage,
      userId: this.context.userId,
      courseId: this.context.courseId || 'general',
      conversationId: this.context.conversationId,
      timestamp: new Date().toISOString(),
      history: conversationHistory ? conversationHistory.slice(-10) : []
    };

    try {
      this.socket.emit('voice_message', message);
      return true;
    } catch (error) {
      console.error('Error sending voice message:', error);
      return false;
    }
  }

  updateContext(newContext: Partial<ChatContext>) {
    this.context = { ...this.context, ...newContext };
    this.sessionId = `${this.context.userId}_${this.context.courseId || 'general'}`;
    console.log('🔄 Context updated:', this.context);

    if (this.isConnected && this.socket) {
      try {
        this.socket.emit('update_context', {
          context: this.context,
          sessionId: this.sessionId,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Error updating context:', error);
      }
    }
  }

  // Callbacks
  onMessage(callback: (message: ChatMessage) => void): () => void {
    this.messageCallbacks.push(callback);
    return () => {
      const index = this.messageCallbacks.indexOf(callback);
      if (index > -1) this.messageCallbacks.splice(index, 1);
    };
  }

  onConnectionChange(callback: (status: ConnectionStatus) => void): () => void {
    this.connectionCallbacks.push(callback);
    return () => {
      const index = this.connectionCallbacks.indexOf(callback);
      if (index > -1) this.connectionCallbacks.splice(index, 1);
    };
  }

  onError(callback: (error: string) => void): () => void {
    this.errorCallbacks.push(callback);
    return () => {
      const index = this.errorCallbacks.indexOf(callback);
      if (index > -1) this.errorCallbacks.splice(index, 1);
    };
  }

  onAudioQualityWarning(callback: (warning: AudioQualityWarning) => void): () => void {
    this.warningCallbacks.push(callback);
    return () => {
      const index = this.warningCallbacks.indexOf(callback);
      if (index > -1) this.warningCallbacks.splice(index, 1);
    };
  }

  get connectionStatus(): ConnectionStatus {
    return {
      isConnected: this.isConnected,
      sessionId: this.sessionId
    };
  }

  disconnect() {
    if (this.socket) {
      console.log('🔌 Disconnecting from Language Coach API');
      this.socket.disconnect();
      this.socket = null;
    }

    this.isConnected = false;
    this.messageCallbacks.length = 0;
    this.connectionCallbacks.length = 0;
    this.errorCallbacks.length = 0;
    this.warningCallbacks.length = 0;
  }
}

export default LanguageCoachWebSocket;
export type { ChatMessage, ChatContext, ConnectionStatus, AudioQualityWarning };
