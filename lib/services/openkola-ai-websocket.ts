import { io, Socket } from 'socket.io-client';

// Types pour l'API Mock OpenKola AI
interface AIResponse {
  session_id: string;
  response: {
    text: string;
    hasAudio: boolean;
    audioData?: string;
    language: string;
    detectedUserLanguage: string;
    learningLevel: string;
    questionType: string;
    culturalContext?: {
      region: string;
      usage: string;
    };
  };
  timestamp: string;
}

interface VoiceProcessedResponse {
  session_id: string;
  transcription: {
    text: string;
    confidence: number;
    language: string;
  };
  response: AIResponse['response'];
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  hasAudio?: boolean;
  audioData?: string;
  metadata?: {
    language?: string;
    learningLevel?: string;
    culturalContext?: any;
    detectedUserLanguage?: string;
    questionType?: string;
    confidence?: number;
    responseTime?: number;
    contextUsed?: boolean;
    contextsUsed?: number;
    cost?: number;
    hasText?: boolean;
    engine?: string;
    model?: string;
    emotion?: string;
    quality?: string;
  };
}

interface ChatContext {
  userId?: string;
  courseId?: string;
  conversationId?: string;
}

interface ConnectionStatus {
  isConnected: boolean;
  sessionId?: string;
  error?: string;
  lastHeartbeat?: Date;
}

interface AudioQualityWarning {
  type: 'audio_quality_warning';
  quality: string;
  feedback: string;
  suggestions: string[];
  timestamp: Date;
}

class OpenKolaAIWebSocket {
  private socket: Socket | null = null;
  private sessionId: string | null = null;
  private isConnected = false;
  private context: ChatContext = {};
  
  private messageCallbacks: ((message: ChatMessage) => void)[] = [];
  private connectionCallbacks: ((status: ConnectionStatus) => void)[] = [];
  private errorCallbacks: ((error: string) => void)[] = [];
  private warningCallbacks: ((warning: AudioQualityWarning) => void)[] = [];
  
  // Système anti-duplication pour éviter les messages doubles
  private lastAudioResponseTime: number = 0;
  private readonly DUPLICATE_THRESHOLD_MS = 2000; // 2 secondes

  constructor(context: ChatContext = {}) {
    this.context = context;
  }

  connect(): Promise<boolean> {
    return new Promise((resolve) => {
      const wsUrl = process.env.NEXT_PUBLIC_WS_URL || process.env.NEXT_PUBLIC_AI_BOT_URL || 'ws://localhost:3003';
      
      this.socket = io(wsUrl, {
        transports: ['websocket', 'polling'],
        timeout: 10000,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
        withCredentials: false,
        forceNew: true
      });

      // Événements de connexion
      this.socket.on('connect', () => {
        console.log('🟢 WebSocket connected:', this.socket?.id);
        console.log('🔗 Connecting to URL:', wsUrl);
        this.isConnected = true;
        this.createSession();
      });

      this.socket.on('disconnect', (reason) => {
        console.log('🔴 WebSocket disconnected:', reason);
        this.isConnected = false;
        this.sessionId = null;
        this.notifyConnectionChange();
      });

      this.socket.on('connect_error', (error) => {
        console.error('❌ WebSocket connection error:', error);
        this.handleError(`Connection failed: ${error.message}`);
        resolve(false);
      });

      // Événements AI Mock
      this.socket.on('login_success', (data: { session_id: string; message: string }) => {
        console.log('✅ Login success:', data);
        this.sessionId = data.session_id;
        this.notifyConnectionChange();
        resolve(true);
      });

      this.socket.on('message_response', (response: any) => {
        console.log('🤖 [EVENT] Message Response:', {
          event: 'message_response',
          content: response.response?.substring(0, 50),
          hasText: !!response.response,
          isVoiceResponse: response.isVoiceResponse,
          shouldPlayAudio: response.shouldPlayAudio,
          timestamp: new Date().toISOString()
        });
        
        // Toujours afficher le message, mais avec le bon format selon le type
        this.handleMessageResponse(response, response.isVoiceResponse || response.shouldPlayAudio);
      });

      this.socket.on('audio_response', (response: any) => {
        console.log('🎙️ [EVENT] Audio Response (IGNORED):', {
          event: 'audio_response',
          timestamp: new Date().toISOString()
        });
        // Complètement ignoré
      });

      this.socket.on('auto_audio_response', (response: any) => {
        console.log('🔊 [EVENT] Auto Audio Response:', {
          event: 'auto_audio_response',
          text: response.text?.substring(0, 50),
          hasText: !!response.text,
          hasAudio: !!response.audio,
          timestamp: new Date().toISOString()
        });
        
        // Juste jouer l'audio automatiquement - le message est déjà affiché
        this.playAutoAudio(response);
      });

      this.socket.on('audio_quality_feedback', (response: any) => {
        console.log('⚠️ Audio Quality Feedback:', response);
        this.handleAudioQualityFeedback(response);
      });

      this.socket.on('session_history', (data: any) => {
        console.log('📜 Session history:', data);
        // Gérer l'historique si nécessaire
      });

      this.socket.on('error', (error: any) => {
        console.error('🚨 Socket error:', error);
        this.handleError(error.error || error.message || 'Unknown error');
      });

      // Timeout pour la connexion
      setTimeout(() => {
        if (!this.sessionId) {
          resolve(false);
        }
      }, 10000);
    });
  }

  private async createSession() {
    if (!this.socket || !this.isConnected) return;

    console.log('🔑 Creating session with context:', this.context);
    
    // Load course context if courseId is provided and not 'general'
    let courseContext = null;
    if (this.context.courseId && this.context.courseId !== 'general') {
      try {
        console.log('📚 Loading course context for:', this.context.courseId);
        const response = await fetch(`/api/v1/ai/context/${this.context.courseId}`);
        if (response.ok) {
          courseContext = await response.json();
          console.log('✅ Course context loaded:', {
            courseTitle: courseContext.course?.title,
            progress: courseContext.progress?.overallProgress,
            lessonsTotal: courseContext.progress?.totalLessons
          });
        } else {
          console.warn('⚠️ Failed to load course context:', response.status);
        }
      } catch (error) {
        console.error('❌ Error loading course context:', error);
      }
    }
    
    this.socket.emit('login', {
      userId: this.context.userId,
      courseId: this.context.courseId || 'general',
      language: 'fr',
      courseContext: courseContext // Send course context to AI backend
    });
  }

  private handleMessageResponse(response: any, isVoiceResponse: boolean = false) {
    const message: ChatMessage = {
      id: `ai_${Date.now()}_${Math.random()}`,
      role: 'assistant',
      content: response.response || response.text_response || '',
      timestamp: new Date(response.timestamp),
      hasAudio: isVoiceResponse,
      metadata: {
        responseTime: response.response_time_ms,
        contextUsed: response.context_used,
        contextsUsed: response.contexts_count
      }
    };

    if (isVoiceResponse) {
      console.log('📤 [SEND] Sending voice message with waveform to UI');
    } else {
      console.log('📤 [SEND] Sending text message to UI');
    }
    
    this.messageCallbacks.forEach(callback => callback(message));
  }

  private handleAudioResponse(response: any) {
    const message: ChatMessage = {
      id: `ai_audio_${Date.now()}_${Math.random()}`,
      role: 'assistant',
      content: response.text_response || '[Réponse audio]',
      timestamp: new Date(response.timestamp),
      hasAudio: response.has_audio || false,
      audioData: response.audio_response,
      metadata: {
        responseTime: response.response_time_ms,
        cost: response.cost,
        hasText: response.has_text
      }
    };

    this.messageCallbacks.forEach(callback => callback(message));
  }

  private playAutoAudio(response: any) {
    console.log('🎵 [AUDIO] Playing automatic audio response');
    
    // Vérifier la duplication basée sur le timestamp
    const now = Date.now();
    if (now - this.lastAudioResponseTime < this.DUPLICATE_THRESHOLD_MS) {
      console.log('⚠️ [DUPLICATE] Ignoring duplicate audio response (within 2s threshold)');
      return;
    }
    this.lastAudioResponseTime = now;
    
    // Juste jouer l'audio - ne pas créer de nouveau message
    if (response.audio || response.audio_data) {
      console.log('🔊 [PLAY] Auto-playing audio response');
      
      // Ici on pourrait déclencher la lecture automatique
      // Pour l'instant on stocke juste les données audio pour le composant UI
      const audioCallback = {
        type: 'auto_audio_play',
        audioData: response.audio || response.audio_data,
        format: response.format || 'wav',
        metadata: {
          language: response.language,
          engine: response.engine,
          model: response.model,
          emotion: response.emotion,
          quality: response.quality
        }
      };
      
      // Notifier les callbacks d'audio automatique (sans créer de message)
      console.log('🎵 [NOTIFY] Notifying audio auto-play');
    }
  }

  private handleError(error: string) {
    this.errorCallbacks.forEach(callback => callback(error));
  }

  private handleAudioQualityFeedback(response: any) {
    console.log('🚨 [AUDIO_QUALITY] Poor audio quality detected, stopping thinking mode');
    
    const warning: AudioQualityWarning = {
      type: 'audio_quality_warning',
      quality: response.quality || 'poor',
      feedback: response.feedback || 'La qualité audio est insuffisante pour traiter votre message.',
      suggestions: response.suggestions || [
        'Parlez plus fort et plus clairement',
        'Rapprochez-vous du microphone',
        'Réduisez le bruit ambiant',
        'Vérifiez votre connexion microphone'
      ],
      timestamp: new Date()
    };

    // Notifier tous les callbacks de warning pour arrêter le thinking mode
    this.warningCallbacks.forEach(callback => callback(warning));
    
    console.log('⚠️ [WARNING] Audio quality warning sent to UI');
  }

  private notifyConnectionChange() {
    const status: ConnectionStatus = {
      isConnected: this.isConnected,
      sessionId: this.sessionId || undefined,
      lastHeartbeat: new Date()
    };
    
    this.connectionCallbacks.forEach(callback => callback(status));
  }

  // Méthodes publiques
  sendMessage(text: string, conversationHistory?: ChatMessage[]): boolean {
    if (!this.socket || !this.isConnected || !this.sessionId) {
      console.warn('❌ Cannot send message: not connected or no session');
      return false;
    }

    console.log('📤 Sending message:', text);
    
    // Ajouter le message utilisateur immédiatement à l'interface
    const userMessage: ChatMessage = {
      id: `user_${Date.now()}_${Math.random()}`,
      role: 'user',
      content: text,
      timestamp: new Date()
    };
    
    this.messageCallbacks.forEach(callback => callback(userMessage));

    // Préparer l'historique de conversation pour l'AI
    let conversationContext = null;
    if (conversationHistory && conversationHistory.length > 0) {
      // Prendre les 10 derniers messages pour éviter des contextes trop longs
      const recentHistory = conversationHistory.slice(-10).map(msg => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp,
        hasAudio: msg.hasAudio
      }));
      
      conversationContext = {
        history: recentHistory,
        totalMessages: conversationHistory.length,
        context: this.generateConversationSummary(recentHistory)
      };
      
      console.log('📚 Including conversation history:', {
        messagesCount: recentHistory.length,
        totalHistory: conversationHistory.length
      });
    }

    // Envoyer à l'API Mock avec le bon événement 'message'
    this.socket.emit('message', {
      session_id: this.sessionId,
      text: text,
      language: 'fr',
      conversationHistory: conversationContext // Ajouter l'historique
    });

    return true;
  }

  sendVoiceMessage(audioData: string, language: string = 'fr', responseLanguage: string = 'fr', conversationHistory?: ChatMessage[]): boolean {
    if (!this.socket || !this.isConnected || !this.sessionId) {
      console.warn('❌ Cannot send voice message: not connected or no session');
      return false;
    }

    console.log('🎙️ Sending voice message');

    // Préparer l'historique de conversation pour l'AI
    let conversationContext = null;
    if (conversationHistory && conversationHistory.length > 0) {
      const recentHistory = conversationHistory.slice(-10).map(msg => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp,
        hasAudio: msg.hasAudio
      }));
      
      conversationContext = {
        history: recentHistory,
        totalMessages: conversationHistory.length,
        context: this.generateConversationSummary(recentHistory)
      };
      
      console.log('🎤📚 Including conversation history with voice message:', {
        messagesCount: recentHistory.length,
        totalHistory: conversationHistory.length
      });
    }

    // Envoi via l'événement 'message' comme dans l'exemple HTML officiel
    console.log('📤 Sending voice message to server:', {
      session_id: this.sessionId,
      audioDataLength: audioData.length,
      message: '[Message vocal]',
      language: language,
      response_language: responseLanguage,
      hasHistory: !!conversationContext
    });
    
    this.socket.emit('message', {
      session_id: this.sessionId,
      message: '[Message vocal]',
      audio_data: audioData,
      language: language,
      response_language: responseLanguage,
      conversationHistory: conversationContext // Ajouter l'historique
    });

    return true;
  }

  // Méthode privée pour générer un résumé de conversation
  private generateConversationSummary(history: any[]): string {
    if (!history || history.length === 0) return '';
    
    const topics = new Set<string>();
    const userQuestions: string[] = [];
    const aiResponses: string[] = [];
    
    history.forEach(msg => {
      if (msg.role === 'user') {
        userQuestions.push(msg.content.substring(0, 100));
        // Extraire des mots-clés simples
        const words = msg.content.toLowerCase().match(/\b\w{4,}\b/g);
        if (words) {
          words.forEach((word: string) => topics.add(word));
        }
      } else if (msg.role === 'assistant') {
        aiResponses.push(msg.content.substring(0, 100));
      }
    });
    
    const summary = {
      topics: Array.from(topics).slice(0, 10), // Top 10 topics
      recentQuestions: userQuestions.slice(-3), // 3 dernières questions
      conversationFlow: `${history.length} messages échangés`,
      hasVoiceMessages: history.some(msg => msg.hasAudio)
    };
    
    return JSON.stringify(summary, null, 2);
  }

  getSessionHistory(limit: number = 20) {
    if (!this.socket || !this.sessionId) return;

    this.socket.emit('get_session_history', {
      session_id: this.sessionId,
      limit
    });
  }

  async updateContext(newContext: Partial<ChatContext>) {
    const oldCourseId = this.context.courseId;
    this.context = { ...this.context, ...newContext };
    console.log('🔄 Context updated:', this.context);
    
    // If course changed and we're connected, update the session with new context
    if (this.isConnected && this.sessionId && newContext.courseId && newContext.courseId !== oldCourseId) {
      console.log('📚 Course changed, loading new context...');
      
      // Load new course context
      let courseContext = null;
      if (newContext.courseId !== 'general') {
        try {
          const response = await fetch(`/api/v1/ai/context/${newContext.courseId}`);
          if (response.ok) {
            courseContext = await response.json();
            console.log('✅ New course context loaded:', {
              courseTitle: courseContext.course?.title,
              progress: courseContext.progress?.overallProgress
            });
          }
        } catch (error) {
          console.error('❌ Error loading new course context:', error);
        }
      }
      
      // Update session context
      this.socket?.emit('update_context', {
        session_id: this.sessionId,
        userId: this.context.userId,
        courseId: this.context.courseId,
        courseContext: courseContext
      });
    }
  }

  // Callbacks
  onMessage(callback: (message: ChatMessage) => void): () => void {
    this.messageCallbacks.push(callback);
    return () => {
      const index = this.messageCallbacks.indexOf(callback);
      if (index > -1) {
        this.messageCallbacks.splice(index, 1);
      }
    };
  }

  onConnectionChange(callback: (status: ConnectionStatus) => void): () => void {
    this.connectionCallbacks.push(callback);
    return () => {
      const index = this.connectionCallbacks.indexOf(callback);
      if (index > -1) {
        this.connectionCallbacks.splice(index, 1);
      }
    };
  }

  onError(callback: (error: string) => void): () => void {
    this.errorCallbacks.push(callback);
    return () => {
      const index = this.errorCallbacks.indexOf(callback);
      if (index > -1) {
        this.errorCallbacks.splice(index, 1);
      }
    };
  }

  onAudioQualityWarning(callback: (warning: AudioQualityWarning) => void): () => void {
    this.warningCallbacks.push(callback);
    return () => {
      const index = this.warningCallbacks.indexOf(callback);
      if (index > -1) {
        this.warningCallbacks.splice(index, 1);
      }
    };
  }

  // Getters
  get connectionStatus(): ConnectionStatus {
    return {
      isConnected: this.isConnected,
      sessionId: this.sessionId || undefined,
      lastHeartbeat: new Date()
    };
  }

  get currentSessionId(): string | null {
    return this.sessionId;
  }

  // Nettoyage
  disconnect() {
    if (this.socket) {
      console.log('🔌 Disconnecting WebSocket');
      this.socket.disconnect();
      this.socket = null;
    }
    
    this.isConnected = false;
    this.sessionId = null;
    this.messageCallbacks.length = 0;
    this.connectionCallbacks.length = 0;
    this.errorCallbacks.length = 0;
    this.warningCallbacks.length = 0;
  }
}

export default OpenKolaAIWebSocket;
export type { ChatMessage, ChatContext, ConnectionStatus, AIResponse, AudioQualityWarning };