"use client";

import { Conversation, Message, ChatContext } from '../types';

export class ConversationManager {
  private static instances: Map<string, ConversationManager> = new Map();
  private conversations: Map<string, Conversation> = new Map();
  private conversationMessages: Map<string, Message[]> = new Map();
  private activeConversationId: string | null = null;
  private userId: string;
  private courseId: string;

  private constructor(userId: string, courseId: string = 'general') {
    this.userId = userId;
    this.courseId = courseId;
    this.loadFromStorage();
  }

  static getInstance(userId: string, courseId: string = 'general'): ConversationManager {
    const key = `${userId}_${courseId}`;
    if (!ConversationManager.instances.has(key)) {
      ConversationManager.instances.set(key, new ConversationManager(userId, courseId));
    }
    return ConversationManager.instances.get(key)!;
  }

  private getStorageKey(suffix: string): string {
    return `openkola_conversations_${this.userId}_${this.courseId}_${suffix}`;
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      // Load conversations
      const conversationsData = localStorage.getItem(this.getStorageKey('list'));
      if (conversationsData) {
        const parsed = JSON.parse(conversationsData);
        parsed.forEach((conv: any) => {
          const conversation: Conversation = {
            ...conv,
            lastMessageTime: new Date(conv.lastMessageTime),
            createdAt: new Date(conv.createdAt),
            updatedAt: new Date(conv.updatedAt)
          };
          this.conversations.set(conv.id, conversation);
        });
      }

      // Load active conversation ID
      const activeId = localStorage.getItem(this.getStorageKey('active'));
      if (activeId && this.conversations.has(activeId)) {
        this.activeConversationId = activeId;
      }

      // Load messages for each conversation
      this.conversations.forEach((conv) => {
        const messages = this.loadMessagesFromStorage(conv.id);
        this.conversationMessages.set(conv.id, messages);
      });
    } catch (error) {
      console.warn('Failed to load conversations from storage:', error);
    }
  }

  private saveToStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      // Save conversations
      const conversationsArray = Array.from(this.conversations.values());
      localStorage.setItem(this.getStorageKey('list'), JSON.stringify(conversationsArray));

      // Save active conversation ID
      if (this.activeConversationId) {
        localStorage.setItem(this.getStorageKey('active'), this.activeConversationId);
      } else {
        localStorage.removeItem(this.getStorageKey('active'));
      }
    } catch (error) {
      console.warn('Failed to save conversations to storage:', error);
    }
  }

  private loadMessagesFromStorage(conversationId: string): Message[] {
    if (typeof window === 'undefined') return [];

    try {
      const key = this.getStorageKey(`messages_${conversationId}`);
      const stored = localStorage.getItem(key);
      if (!stored) return [];

      const messages = JSON.parse(stored);
      return messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
    } catch (error) {
      console.warn(`Failed to load messages for conversation ${conversationId}:`, error);
      return [];
    }
  }

  private saveMessagesToStorage(conversationId: string, messages: Message[]): void {
    if (typeof window === 'undefined') return;

    try {
      const key = this.getStorageKey(`messages_${conversationId}`);
      localStorage.setItem(key, JSON.stringify(messages));
    } catch (error) {
      console.warn(`Failed to save messages for conversation ${conversationId}:`, error);
    }
  }

  createConversation(context: ChatContext, title?: string): Conversation {
    const id = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date();
    
    const conversation: Conversation = {
      id,
      title: title || this.generateTitle(context),
      lastMessage: '',
      lastMessageTime: now,
      messageCount: 0,
      context,
      isActive: false,
      createdAt: now,
      updatedAt: now
    };

    this.conversations.set(id, conversation);
    this.conversationMessages.set(id, []);
    this.saveToStorage();

    return conversation;
  }

  private generateTitle(context: ChatContext): string {
    if (context.courseId === 'catalog') {
      return 'Course Discovery Chat';
    } else if (context.courseId) {
      return `Course Chat`;
    }
    return 'New Conversation';
  }

  deleteConversation(id: string): boolean {
    if (!this.conversations.has(id)) return false;

    // Delete from memory
    this.conversations.delete(id);
    this.conversationMessages.delete(id);

    // Delete from storage
    if (typeof window !== 'undefined') {
      const messageKey = this.getStorageKey(`messages_${id}`);
      localStorage.removeItem(messageKey);
    }

    // Update active conversation if needed
    if (this.activeConversationId === id) {
      const remaining = Array.from(this.conversations.values());
      this.activeConversationId = remaining.length > 0 ? remaining[0].id : null;
    }

    this.saveToStorage();
    return true;
  }

  switchConversation(id: string): boolean {
    if (!this.conversations.has(id)) return false;

    // Deactivate current conversation
    if (this.activeConversationId) {
      const current = this.conversations.get(this.activeConversationId);
      if (current) {
        current.isActive = false;
        this.conversations.set(this.activeConversationId, current);
      }
    }

    // Activate new conversation
    const conversation = this.conversations.get(id);
    if (conversation) {
      conversation.isActive = true;
      this.conversations.set(id, conversation);
      this.activeConversationId = id;
      this.saveToStorage();
      return true;
    }

    return false;
  }

  updateConversation(id: string, updates: Partial<Conversation>): boolean {
    const conversation = this.conversations.get(id);
    if (!conversation) return false;

    const updated = {
      ...conversation,
      ...updates,
      updatedAt: new Date()
    };

    this.conversations.set(id, updated);
    this.saveToStorage();
    return true;
  }

  getActiveConversation(): Conversation | null {
    if (!this.activeConversationId) return null;
    return this.conversations.get(this.activeConversationId) || null;
  }

  getConversations(): Conversation[] {
    return Array.from(this.conversations.values());
  }

  getConversationMessages(id: string): Message[] {
    return this.conversationMessages.get(id) || [];
  }

  addMessage(conversationId: string, message: Message): void {
    console.log(`💾 ConversationManager.addMessage: Ajout ${message.type} (${message.id}) à ${conversationId}`);
    
    const messages = this.conversationMessages.get(conversationId) || [];
    
    // Vérifier les doublons avant d'ajouter
    const exists = messages.some(m => 
      m.id === message.id || 
      (m.content === message.content && m.type === message.type && 
       Math.abs(m.timestamp.getTime() - message.timestamp.getTime()) < 1000)
    );
    
    if (exists) {
      console.log(`⚠️ Message déjà existant, ignoré: ${message.id}`);
      return;
    }
    
    messages.push(message);
    this.conversationMessages.set(conversationId, messages);
    console.log(`✅ Message ajouté. Total: ${messages.length} messages dans conversation ${conversationId}`);

    // Update conversation metadata
    const conversation = this.conversations.get(conversationId);
    if (conversation) {
      conversation.lastMessage = message.content.substring(0, 50) + (message.content.length > 50 ? '...' : '');
      conversation.lastMessageTime = message.timestamp;
      conversation.messageCount = messages.length;
      conversation.updatedAt = new Date();
      this.conversations.set(conversationId, conversation);
      console.log(`📋 Conversation metadata mise à jour: ${conversation.messageCount} messages`);
    }

    // Save to storage
    try {
      this.saveMessagesToStorage(conversationId, messages);
      this.saveToStorage();
      console.log(`💾 Sauvegardé en localStorage: ${messages.length} messages`);
    } catch (error) {
      console.error('❌ Erreur sauvegarde:', error);
    }
  }

  clearConversationMessages(conversationId: string): void {
    this.conversationMessages.set(conversationId, []);
    
    const conversation = this.conversations.get(conversationId);
    if (conversation) {
      conversation.lastMessage = '';
      conversation.messageCount = 0;
      conversation.updatedAt = new Date();
      this.conversations.set(conversationId, conversation);
    }

    this.saveMessagesToStorage(conversationId, []);
    this.saveToStorage();
  }

  getActiveConversationId(): string | null {
    return this.activeConversationId;
  }

  // Cleanup old conversations (older than 30 days with no activity)
  cleanup(): number {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const toDelete: string[] = [];

    this.conversations.forEach((conv) => {
      if (conv.lastMessageTime < thirtyDaysAgo && conv.messageCount === 0) {
        toDelete.push(conv.id);
      }
    });

    toDelete.forEach(id => this.deleteConversation(id));
    return toDelete.length;
  }

  // Export conversation data
  exportConversation(conversationId: string): string | null {
    const conversation = this.conversations.get(conversationId);
    const messages = this.conversationMessages.get(conversationId);

    if (!conversation || !messages) return null;

    return JSON.stringify({
      conversation,
      messages
    }, null, 2);
  }
}