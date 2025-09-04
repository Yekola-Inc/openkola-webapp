// Service WebSocket natif pour l'API Language Coach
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
  private ws: WebSocket | null = null;
  private isConnected = false;
  private context: ChatContext;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;

  private messageCallbacks: ((message: ChatMessage) => void)[] = [];
  private connectionCallbacks: ((status: ConnectionStatus) => void)[] = [];
  private errorCallbacks: ((error: string) => void)[] = [];
  private warningCallbacks: ((warning: AudioQualityWarning) => void)[] = [];

  constructor(context: ChatContext) {
    this.context = context;
  }

  async connect(): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        // URL du WebSocket Language Coach API
        const wsUrl = process.env.NEXT_PUBLIC_LANGUAGE_COACH_URL || 'ws://localhost:8080';
        
        console.log('🔗 Connecting to Language Coach API:', wsUrl);
        
        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          console.log('✅ Connected to Language Coach API');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.notifyConnectionChange();
          resolve(true);
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log('📨 Received message:', data.type);
            
            switch (data.type) {
              case 'assistant_message':
                this.handleAssistantMessage(data);
                break;
              case 'status':
                // Status updates (thinking, done)
                console.log('📊 Status:', data.value);
                break;
              case 'error':
                this.handleError(data.error || 'Unknown error');
                break;
              case 'history_snapshot':
              case 'course_snapshot':
              case 'course_set_ok':
              case 'history_cleared':
              case 'course_cleared':
                // Ces messages sont des réponses à des commandes, on peut les ignorer pour l'instant
                console.log('📋 Command response:', data.type);
                break;
              default:
                console.log('Unknown message type:', data.type);
            }
          } catch (error) {
            console.error('Error parsing message:', error);
          }
        };

        this.ws.onclose = (event) => {
          console.log('🔴 WebSocket closed:', event.code, event.reason);
          this.isConnected = false;
          this.notifyConnectionChange();
          
          // Tentative de reconnexion automatique
          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`🔄 Attempting reconnection ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
            this.reconnectTimer = setTimeout(() => {
              this.connect();
            }, 2000 * this.reconnectAttempts);
          }
          
          if (this.reconnectAttempts === 1) {
            resolve(false);
          }
        };

        this.ws.onerror = (error) => {
          console.error('❌ WebSocket error:', error);
          this.handleError('Connection failed');
          resolve(false);
        };

        // Timeout pour la connexion
        setTimeout(() => {
          if (!this.isConnected) {
            console.log('⏰ Connection timeout');
            resolve(false);
          }
        }, 10000);

      } catch (error) {
        console.error('Error creating WebSocket:', error);
        resolve(false);
      }
    });
  }

  private handleAssistantMessage(data: any) {
    console.log('🤖 Processing assistant message:', data);
    
    // Le serveur envoie { type: 'assistant_message', sessionId, data: coach }
    // où coach contient { say, quickReplies, coachJSON: {...}, stateDelta: {...} }
    const coachResponse = data.data;
    
    if (!coachResponse || !coachResponse.say) {
      console.warn('Invalid coach response:', coachResponse);
      return;
    }

    const message: ChatMessage = {
      id: `assistant_${Date.now()}_${Math.random()}`,
      role: 'assistant',
      content: coachResponse.say,
      timestamp: new Date(),
      metadata: {
        isStreaming: true, // Pour l'effet typewriter
        quickReplies: coachResponse.quickReplies || [],
        coachJSON: coachResponse.coachJSON,
        stateDelta: coachResponse.stateDelta,
        language: coachResponse.coachJSON?.language,
        exercises: coachResponse.coachJSON?.exercises,
        culturalNote: coachResponse.coachJSON?.culturalNote,
        examples: coachResponse.coachJSON?.examples
      }
    };
    
    console.log('✅ Sending assistant message to UI:', message.content.substring(0, 100));
    this.messageCallbacks.forEach(callback => callback(message));
  }

  private handleAudioQualityWarning(data: any) {
    const warning: AudioQualityWarning = {
      quality: data.quality || 'poor',
      feedback: data.feedback || 'Audio quality is insufficient',
      suggestions: data.suggestions || ['Speak louder', 'Get closer to microphone']
    };
    
    this.warningCallbacks.forEach(callback => callback(warning));
  }

  private handleError(error: string) {
    this.errorCallbacks.forEach(callback => callback(error));
  }

  private notifyConnectionChange() {
    const status: ConnectionStatus = {
      isConnected: this.isConnected,
      sessionId: this.context.userId
    };
    
    this.connectionCallbacks.forEach(callback => callback(status));
  }

  sendMessage(text: string, conversationHistory?: any[]): boolean {
    if (!this.isConnected || !this.ws) {
      console.warn('❌ Cannot send message: not connected');
      return false;
    }

    console.log('📤 Sending text message:', text.substring(0, 50));

    // Générer un sessionId basé sur le contexte utilisateur
    const sessionId = `${this.context.userId}_${this.context.courseId || 'general'}`;

    const message = {
      type: 'user_message',
      sessionId: sessionId,
      message: text, // Le serveur attend 'message' pas 'content'
      ragContext: '' // Optionnel, pour le RAG context
    };

    try {
      this.ws.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('Error sending message:', error);
      return false;
    }
  }

  sendVoiceMessage(audioBase64: string, language: string = 'fr', responseLanguage: string = 'fr', conversationHistory?: any[]): boolean {
    if (!this.isConnected || !this.ws) {
      console.warn('❌ Cannot send voice message: not connected');
      return false;
    }

    console.log('🎤 Sending voice message');

    const message = {
      type: 'voice_message',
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
      this.ws.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('Error sending voice message:', error);
      return false;
    }
  }

  updateContext(newContext: Partial<ChatContext>) {
    this.context = { ...this.context, ...newContext };
    console.log('🔄 Context updated:', this.context);

    if (this.isConnected && this.ws) {
      const updateMessage = {
        type: 'update_context',
        context: this.context,
        timestamp: new Date().toISOString()
      };

      try {
        this.ws.send(JSON.stringify(updateMessage));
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
      sessionId: this.context.userId
    };
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      console.log('🔌 Disconnecting from Language Coach API');
      this.ws.close();
      this.ws = null;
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