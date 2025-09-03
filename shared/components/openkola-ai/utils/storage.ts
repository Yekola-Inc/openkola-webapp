"use client";

import { Message } from '../types';

export class ChatStorage {
  private static instance: ChatStorage;
  private readonly maxMessages = 50;

  static getInstance(): ChatStorage {
    if (!ChatStorage.instance) {
      ChatStorage.instance = new ChatStorage();
    }
    return ChatStorage.instance;
  }

  private getStorageKey(courseId: string, userId: string): string {
    if (typeof window === 'undefined') {
      return `chat_history_${courseId}_${userId}_server`;
    }
    
    // Get or create unique tab ID
    let tabId = window.sessionStorage.getItem('openkola-ai-tab-id');
    if (!tabId) {
      tabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      window.sessionStorage.setItem('openkola-ai-tab-id', tabId);
    }
    
    return `openkola_ai_${courseId}_${userId}_${tabId}`;
  }

  saveMessage(message: Message, courseId: string, userId: string, isConnected: boolean = true): void {
    if (typeof window === 'undefined') return;
    
    // Don't save system error messages when offline to prevent spam
    if (!isConnected && (message.type === 'system' || message.content.includes('offline'))) {
      console.log('Skipping offline system message storage');
      return;
    }
    
    const key = this.getStorageKey(courseId, userId);
    
    try {
      const existing = this.loadMessages(courseId, userId);
      const updated = [...existing, message];
      
      // More aggressive cleanup when offline to prevent accumulation
      const maxAllowed = isConnected ? this.maxMessages : Math.min(this.maxMessages, 20);
      
      if (updated.length > maxAllowed) {
        // When offline, keep only recent user messages and successful AI responses
        if (!isConnected) {
          const filtered = updated.filter(msg => 
            msg.type === 'user' || 
            (msg.type === 'assistant' && !msg.content.includes('offline') && !msg.content.includes('unavailable'))
          ).slice(-maxAllowed);
          localStorage.setItem(key, JSON.stringify(filtered));
        } else {
          // Normal cleanup when online
          updated.splice(0, updated.length - maxAllowed);
          localStorage.setItem(key, JSON.stringify(updated));
        }
      } else {
        localStorage.setItem(key, JSON.stringify(updated));
      }
    } catch (error) {
      console.warn('Failed to save message to localStorage:', error);
    }
  }

  loadMessages(courseId: string, userId: string): Message[] {
    if (typeof window === 'undefined') return [];
    
    const key = this.getStorageKey(courseId, userId);
    
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return [];
      
      const messages = JSON.parse(stored);
      return messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
    } catch (error) {
      console.warn('Failed to load messages from localStorage:', error);
      return [];
    }
  }

  clearMessages(courseId: string, userId: string): void {
    if (typeof window === 'undefined') return;
    
    const key = this.getStorageKey(courseId, userId);
    localStorage.removeItem(key);
  }

  hasMessages(courseId: string, userId: string): boolean {
    return this.loadMessages(courseId, userId).length > 0;
  }

  exportMessages(courseId: string, userId: string): string {
    const messages = this.loadMessages(courseId, userId);
    return JSON.stringify(messages, null, 2);
  }

  importMessages(data: string, courseId: string, userId: string): boolean {
    try {
      const messages = JSON.parse(data) as Message[];
      const key = this.getStorageKey(courseId, userId);
      
      // Validate message format
      const validMessages = messages.filter(msg => 
        msg.id && msg.type && msg.content && msg.timestamp
      );
      
      localStorage.setItem(key, JSON.stringify(validMessages));
      return true;
    } catch (error) {
      console.error('Failed to import messages:', error);
      return false;
    }
  }

  // Clean up old offline messages and duplicates
  cleanupMessages(courseId: string, userId: string): number {
    if (typeof window === 'undefined') return 0;
    
    const messages = this.loadMessages(courseId, userId);
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    // Remove duplicate messages and old offline messages
    const cleaned = messages.filter((msg, index, arr) => {
      // Remove duplicates based on content and timestamp proximity (within 1 second)
      const duplicate = arr.find((other, otherIndex) => 
        otherIndex !== index && 
        other.content === msg.content &&
        Math.abs(other.timestamp.getTime() - msg.timestamp.getTime()) < 1000
      );
      
      if (duplicate) return false;
      
      // Remove old offline/error messages
      if (msg.type === 'system' && msg.timestamp < oneDayAgo) return false;
      if (msg.content.includes('offline') && msg.timestamp < oneDayAgo) return false;
      if (msg.content.includes('unavailable') && msg.timestamp < oneDayAgo) return false;
      
      return true;
    });
    
    const removedCount = messages.length - cleaned.length;
    
    if (removedCount > 0) {
      const key = this.getStorageKey(courseId, userId);
      localStorage.setItem(key, JSON.stringify(cleaned));
      console.log(`Cleaned up ${removedCount} old/duplicate messages`);
    }
    
    return removedCount;
  }

  // Get storage usage info
  getStorageInfo(courseId: string, userId: string): { messageCount: number; sizeKB: number; lastCleanup: Date | null } {
    const messages = this.loadMessages(courseId, userId);
    const key = this.getStorageKey(courseId, userId);
    const data = localStorage.getItem(key) || '[]';
    const sizeKB = new Blob([data]).size / 1024;
    
    return {
      messageCount: messages.length,
      sizeKB: Math.round(sizeKB * 100) / 100,
      lastCleanup: null // Could be stored separately if needed
    };
  }
}