import { 
  CoachMessage, 
  CoachResponse, 
  CourseContext, 
  LanguageCoachContext, 
  LanguageCoachConfig, 
  ConnectionStatus,
  WSMessage,
  WSResponse
} from '@/shared/components/openkola-ai/types';

export default class LanguageCoachClient {
  private ws: WebSocket | null = null;
  private config: LanguageCoachConfig;
  private context: LanguageCoachContext;
  private connectionStatus: ConnectionStatus = {
    isConnected: false,
    isConnecting: false
  };
  
  // Message history for context
  private messageHistory: CoachMessage[] = [];
  
  // Event callbacks
  private onMessageCallback?: (message: CoachMessage) => void;
  private onStatusCallback?: (status: ConnectionStatus) => void;
  private onErrorCallback?: (error: string) => void;
  
  // Promise resolvers for pending requests
  private pendingRequests = new Map<string, {
    resolve: (value: any) => void;
    reject: (error: any) => void;
    timeout: NodeJS.Timeout;
  }>();

  constructor(context: LanguageCoachContext, config: Partial<LanguageCoachConfig> = {}) {
    this.context = context;
    this.config = {
      apiUrl: config.apiUrl || 'ws://localhost:8080',
      autoConnect: config.autoConnect ?? true,
      enableHistory: config.enableHistory ?? true,
      enableCourseMode: config.enableCourseMode ?? true,
      maxHistoryLength: config.maxHistoryLength || 20,
      reconnectAttempts: config.reconnectAttempts || 3,
      timeout: config.timeout || 30000
    };

    if (this.config.autoConnect) {
      this.connect();
    }
  }

  // ===== Connection Management =====

  async connect(): Promise<void> {
    if (this.connectionStatus.isConnected || this.connectionStatus.isConnecting) {
      return;
    }

    return new Promise((resolve, reject) => {
      this.connectionStatus = { isConnected: false, isConnecting: true };
      this.notifyStatusChange();

      try {
        this.ws = new WebSocket(this.config.apiUrl);
        
        this.ws.onopen = () => {
          console.log('✅ Connected to OpenKola Language Coach');
          this.connectionStatus = { 
            isConnected: true, 
            isConnecting: false,
            sessionId: this.context.sessionId
          };
          this.notifyStatusChange();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleWebSocketMessage(event);
        };

        this.ws.onerror = (error) => {
          console.error('❌ WebSocket error:', error);
          this.connectionStatus = { 
            isConnected: false, 
            isConnecting: false, 
            error: 'Connection failed' 
          };
          this.notifyStatusChange();
          this.notifyError('Connection failed');
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('🔌 WebSocket connection closed');
          this.connectionStatus = { isConnected: false, isConnecting: false };
          this.notifyStatusChange();
        };

      } catch (error) {
        this.connectionStatus = { 
          isConnected: false, 
          isConnecting: false, 
          error: 'Failed to create connection' 
        };
        this.notifyStatusChange();
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    
    // Clear pending requests
    this.pendingRequests.forEach(({ reject, timeout }) => {
      clearTimeout(timeout);
      reject(new Error('Connection closed'));
    });
    this.pendingRequests.clear();
    
    this.connectionStatus = { isConnected: false, isConnecting: false };
    this.notifyStatusChange();
  }

  // ===== Message Sending =====

  async sendMessage(text: string, ragContext: string = ''): Promise<CoachResponse> {
    if (!this.connectionStatus.isConnected) {
      throw new Error('Not connected to Language Coach');
    }

    // Add user message to history
    const userMessage: CoachMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };
    
    this.addToHistory(userMessage);
    this.notifyNewMessage(userMessage);

    // Send to WebSocket
    const wsMessage: WSMessage = {
      type: 'user_message',
      sessionId: this.context.sessionId,
      message: text,
      ragContext
    };

    return this.sendWSMessage(wsMessage);
  }

  async sendVoiceMessage(audioBlob: Blob): Promise<CoachResponse> {
    // For now, convert to text and send as regular message
    // TODO: Implement voice transcription
    const userMessage: CoachMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: '[Voice message]',
      timestamp: new Date(),
      metadata: { confidence: 0.9 }
    };
    
    this.addToHistory(userMessage);
    this.notifyNewMessage(userMessage);

    const wsMessage: WSMessage = {
      type: 'user_message',
      sessionId: this.context.sessionId,
      message: '[Voice message - transcription not implemented yet]'
    };

    return this.sendWSMessage(wsMessage);
  }

  // ===== Course Mode =====

  async setCourseContext(courseContext: CourseContext): Promise<void> {
    this.context.courseContext = courseContext;
    
    const wsMessage: WSMessage = {
      type: 'course_set',
      sessionId: this.context.sessionId,
      courseContext
    };

    await this.sendWSMessage(wsMessage);
    console.log('📚 Course context set:', courseContext.courseId);
  }

  async clearCourseContext(): Promise<void> {
    this.context.courseContext = undefined;
    
    const wsMessage: WSMessage = {
      type: 'course_clear',
      sessionId: this.context.sessionId
    };

    await this.sendWSMessage(wsMessage);
    console.log('🗑️ Course context cleared');
  }

  // ===== History Management =====

  async getHistory(): Promise<CoachMessage[]> {
    const wsMessage: WSMessage = {
      type: 'history_get',
      sessionId: this.context.sessionId
    };

    const response = await this.sendWSMessage(wsMessage);
    return response.data || [];
  }

  async clearHistory(): Promise<void> {
    this.messageHistory = [];
    
    const wsMessage: WSMessage = {
      type: 'history_clear',
      sessionId: this.context.sessionId
    };

    await this.sendWSMessage(wsMessage);
    console.log('🗑️ History cleared');
  }

  // ===== Event Handlers =====

  onMessage(callback: (message: CoachMessage) => void): void {
    this.onMessageCallback = callback;
  }

  onStatusChange(callback: (status: ConnectionStatus) => void): void {
    this.onStatusCallback = callback;
  }

  onError(callback: (error: string) => void): void {
    this.onErrorCallback = callback;
  }

  // ===== Private Methods =====

  private sendWSMessage(message: WSMessage): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        reject(new Error('WebSocket not connected'));
        return;
      }

      const requestId = `req_${Date.now()}_${Math.random()}`;
      
      // Set up timeout
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(requestId);
        reject(new Error('Request timeout'));
      }, this.config.timeout);

      // Store request
      this.pendingRequests.set(requestId, { resolve, reject, timeout });

      // Send message
      const messageWithId = { ...message, requestId };
      this.ws.send(JSON.stringify(messageWithId));
    });
  }

  private handleWebSocketMessage(event: MessageEvent): void {
    try {
      const response: WSResponse = JSON.parse(event.data);
      
      switch (response.type) {
        case 'hello':
          console.log('👋 Received hello from server');
          break;

        case 'status':
          if (response.value === 'thinking') {
            console.log('🤔 AI is thinking...');
          } else if (response.value === 'done') {
            console.log('✅ AI response complete');
          }
          break;

        case 'assistant_message':
          this.handleAssistantMessage(response);
          break;

        case 'error':
          console.error('❌ Server error:', response.error);
          this.notifyError(response.error || 'Unknown error');
          break;

        default:
          console.log('📨 Received:', response.type);
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  private handleAssistantMessage(response: WSResponse): void {
    if (!response.data) return;

    const assistantMessage: CoachMessage = {
      id: Date.now().toString(),
      role: 'assistant',
      content: response.data.say,
      timestamp: new Date(),
      coachResponse: response.data,
      metadata: {
        language: response.data.coachJSON.language,
        level: response.data.coachJSON.levelGuess
      }
    };

    this.addToHistory(assistantMessage);
    this.notifyNewMessage(assistantMessage);
  }

  private addToHistory(message: CoachMessage): void {
    if (!this.config.enableHistory) return;
    
    this.messageHistory.push(message);
    
    // Limit history size
    if (this.messageHistory.length > this.config.maxHistoryLength) {
      this.messageHistory = this.messageHistory.slice(-this.config.maxHistoryLength);
    }
  }

  private notifyNewMessage(message: CoachMessage): void {
    if (this.onMessageCallback) {
      this.onMessageCallback(message);
    }
  }

  private notifyStatusChange(): void {
    if (this.onStatusCallback) {
      this.onStatusCallback(this.connectionStatus);
    }
  }

  private notifyError(error: string): void {
    if (this.onErrorCallback) {
      this.onErrorCallback(error);
    }
  }

  // ===== Getters =====

  get isConnected(): boolean {
    return this.connectionStatus.isConnected;
  }

  get messages(): CoachMessage[] {
    return [...this.messageHistory];
  }

  get currentCourse(): CourseContext | undefined {
    return this.context.courseContext;
  }

  get status(): ConnectionStatus {
    return { ...this.connectionStatus };
  }
}