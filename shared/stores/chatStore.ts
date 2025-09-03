"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Message, Conversation, ChatContext } from '../components/openkola-ai/types';

// Enhanced Message interface with context awareness
export interface EnhancedMessage extends Message {
  conversationId: string;
  contextSnapshot?: {
    courseId?: string;
    topic?: string;
    userLevel?: string;
    previousMessages: number; // Count of messages before this one
  };
}

// Enhanced Conversation interface with AI context
export interface EnhancedConversation extends Conversation {
  aiContext: {
    messageHistory: string[]; // Summary of key messages for context
    currentTopic?: string;
    userPreferences?: {
      language?: string;
      level?: string;
      interests?: string[];
    };
    lastContextUpdate: Date;
  };
}

// Stable empty array reference to avoid infinite loops
const EMPTY_MESSAGES_ARRAY: EnhancedMessage[] = [];

// Helper function to safely get timestamp for sorting
const getTimestamp = (date: Date | string | number): number => {
  if (date instanceof Date) {
    return date.getTime();
  }
  if (typeof date === 'string') {
    return new Date(date).getTime();
  }
  if (typeof date === 'number') {
    return date;
  }
  return 0;
};

interface ChatStore {
  // State
  conversations: Map<string, EnhancedConversation>;
  messages: Map<string, EnhancedMessage[]>; // conversationId -> messages
  sortedConversations: EnhancedConversation[]; // Computed sorted array
  activeConversationId: string | null;
  isLoading: boolean;
  lastSyncTime: Date | null;

  // Core Actions
  createConversation: (context: ChatContext, title?: string) => string;
  deleteConversation: (id: string) => boolean;
  switchConversation: (id: string) => boolean;
  updateConversation: (id: string, updates: Partial<EnhancedConversation>) => boolean;
  
  // Message Actions
  addMessage: (conversationId: string, message: Omit<EnhancedMessage, 'conversationId'>) => void;
  addUserMessage: (conversationId: string, content: string, metadata?: Record<string, any>) => EnhancedMessage;
  addAIMessage: (conversationId: string, content: string, metadata?: Record<string, any>) => EnhancedMessage;
  addSystemMessage: (conversationId: string, content: string) => EnhancedMessage;
  updateMessage: (conversationId: string, messageId: string, updates: Partial<EnhancedMessage>) => boolean;
  getMessages: (conversationId: string) => EnhancedMessage[];
  clearMessages: (conversationId: string) => void;
  
  // Context Management for AI
  buildAIContext: (conversationId: string) => {
    systemPrompt: string;
    messageHistory: Array<{role: 'user' | 'assistant'; content: string}>;
    metadata: Record<string, any>;
  };
  updateAIContext: (conversationId: string, newMessage: EnhancedMessage) => void;
  
  // Getters
  getActiveConversation: () => EnhancedConversation | null;
  getConversationsList: () => EnhancedConversation[];
  getStorageStats: () => {
    totalConversations: number;
    totalMessages: number;
    storageSize: number;
  };
  
  // Internal methods
  _recomputeSortedConversations: () => void;
  
  // Utility Actions
  cleanup: () => number;
  exportConversation: (conversationId: string) => string | null;
  importConversation: (data: string) => boolean;
  reset: () => void;
}

const DEFAULT_SYSTEM_PROMPT = `Tu es OpenKola AI, un assistant virtuel spécialisé dans l'apprentissage des langues. Tu fais partie de la plateforme OpenKola, une plateforme éducative moderne et innovante.

Tes caractéristiques :
- Tu es expert en apprentissage des langues (français, anglais, espagnol, italien, allemand, langues africaines, etc.)
- Tu proposes des méthodes d'apprentissage interactives et engageantes
- Tu peux corriger les erreurs, expliquer la grammaire, proposer des exercices
- Tu adaptes ton niveau au niveau de l'utilisateur
- Tu es encourageant et patient
- Tu peux suggérer des cours disponibles sur la plateforme OpenKola

Ton style :
- Convivial et professionnel
- Utilise du **markdown** pour la mise en forme (gras, italique, titres)
- Propose des exemples concrets avec du \`code\` inline si nécessaire
- Encourage la pratique active

Réponds toujours en français sauf si l'utilisateur te demande explicitement de parler dans une autre langue pour pratiquer.`;

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      // Initial State
      conversations: new Map(),
      messages: new Map(),
      sortedConversations: [],
      activeConversationId: null,
      isLoading: false,
      lastSyncTime: null,

      // Core Actions
      createConversation: (context: ChatContext, title?: string) => {
        const id = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const now = new Date();
        
        const conversation: EnhancedConversation = {
          id,
          title: title || generateTitle(context),
          lastMessage: '',
          lastMessageTime: now,
          messageCount: 0,
          context,
          isActive: false,
          createdAt: now,
          updatedAt: now,
          aiContext: {
            messageHistory: [],
            currentTopic: undefined,
            userPreferences: {
              language: context.metadata?.preferredLanguage,
              level: context.metadata?.learningLevel,
              interests: context.metadata?.interests || []
            },
            lastContextUpdate: now
          }
        };

        set((state) => {
          const newConversations = new Map(state.conversations);
          const newMessages = new Map(state.messages);
          
          newConversations.set(id, conversation);
          newMessages.set(id, []);
          
          const sortedConversations = Array.from(newConversations.values()).sort(
            (a, b) => getTimestamp(b.lastMessageTime) - getTimestamp(a.lastMessageTime)
          );
          
          return {
            conversations: newConversations,
            messages: newMessages,
            sortedConversations,
            lastSyncTime: now
          };
        });

        return id;
      },

      deleteConversation: (id: string) => {
        const { conversations, messages, activeConversationId } = get();
        
        if (!conversations.has(id)) return false;

        set((state) => {
          const newConversations = new Map(state.conversations);
          const newMessages = new Map(state.messages);
          
          newConversations.delete(id);
          newMessages.delete(id);
          
          // Update active conversation if needed
          let newActiveId = state.activeConversationId;
          if (activeConversationId === id) {
            const remaining = Array.from(newConversations.values());
            newActiveId = remaining.length > 0 ? remaining[0].id : null;
          }

          const sortedConversations = Array.from(newConversations.values()).sort(
            (a, b) => getTimestamp(b.lastMessageTime) - getTimestamp(a.lastMessageTime)
          );
          
          return {
            conversations: newConversations,
            messages: newMessages,
            sortedConversations,
            activeConversationId: newActiveId,
            lastSyncTime: new Date()
          };
        });

        return true;
      },

      switchConversation: (id: string) => {
        const { conversations } = get();
        
        if (!conversations.has(id)) return false;

        set((state) => {
          const newConversations = new Map(state.conversations);
          
          // Deactivate current conversation
          if (state.activeConversationId) {
            const current = newConversations.get(state.activeConversationId);
            if (current) {
              newConversations.set(state.activeConversationId, {
                ...current,
                isActive: false
              });
            }
          }

          // Activate new conversation
          const conversation = newConversations.get(id);
          if (conversation) {
            newConversations.set(id, {
              ...conversation,
              isActive: true
            });
          }

          const sortedConversations = Array.from(newConversations.values()).sort(
            (a, b) => getTimestamp(b.lastMessageTime) - getTimestamp(a.lastMessageTime)
          );
          
          return {
            conversations: newConversations,
            sortedConversations,
            activeConversationId: id,
            lastSyncTime: new Date()
          };
        });

        return true;
      },

      updateConversation: (id: string, updates: Partial<EnhancedConversation>) => {
        const { conversations } = get();
        const conversation = conversations.get(id);
        
        if (!conversation) return false;

        set((state) => {
          const newConversations = new Map(state.conversations);
          newConversations.set(id, {
            ...conversation,
            ...updates,
            updatedAt: new Date()
          });

          const sortedConversations = Array.from(newConversations.values()).sort(
            (a, b) => getTimestamp(b.lastMessageTime) - getTimestamp(a.lastMessageTime)
          );

          return {
            conversations: newConversations,
            sortedConversations,
            lastSyncTime: new Date()
          };
        });

        return true;
      },

      // Message Actions
      addMessage: (conversationId: string, message: Omit<EnhancedMessage, 'conversationId'>) => {
        const { conversations, messages } = get();
        const conversation = conversations.get(conversationId);
        
        if (!conversation) return;

        const enhancedMessage: EnhancedMessage = {
          ...message,
          conversationId,
          contextSnapshot: {
            courseId: conversation.context.courseId,
            topic: conversation.aiContext.currentTopic,
            userLevel: conversation.aiContext.userPreferences?.level,
            previousMessages: messages.get(conversationId)?.length || 0
          }
        };

        set((state) => {
          const newMessages = new Map(state.messages);
          const newConversations = new Map(state.conversations);
          
          // Add message
          const conversationMessages = newMessages.get(conversationId) || [];
          conversationMessages.push(enhancedMessage);
          newMessages.set(conversationId, conversationMessages);
          
          // Update conversation metadata
          const updatedConversation = {
            ...conversation,
            lastMessage: (() => {
              const content = typeof message.content === 'string' ? message.content : '';
              return content.substring(0, 50) + (content.length > 50 ? '...' : '');
            })(),
            lastMessageTime: message.timestamp,
            messageCount: conversationMessages.length,
            updatedAt: new Date()
          };
          
          newConversations.set(conversationId, updatedConversation);
          
          const sortedConversations = Array.from(newConversations.values()).sort(
            (a, b) => getTimestamp(b.lastMessageTime) - getTimestamp(a.lastMessageTime)
          );

          return {
            conversations: newConversations,
            messages: newMessages,
            sortedConversations,
            lastSyncTime: new Date()
          };
        });

        // Update AI context
        get().updateAIContext(conversationId, enhancedMessage);
      },

      // Specialized message creators
      addUserMessage: (conversationId: string, content: string, metadata?: Record<string, any>) => {
        const message: Omit<EnhancedMessage, 'conversationId'> = {
          id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: 'user',
          content,
          timestamp: new Date(),
          metadata
        };

        get().addMessage(conversationId, message);
        console.log(`👤 User message added: ${message.id} to conversation ${conversationId}`);
        return { ...message, conversationId } as EnhancedMessage;
      },

      addAIMessage: (conversationId: string, content: string, metadata?: Record<string, any>) => {
        const message: Omit<EnhancedMessage, 'conversationId'> = {
          id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: 'assistant',
          content,
          timestamp: new Date(),
          metadata: {
            ...metadata,
            source: 'ai',
            processed: true
          },
          // Si isStreaming n'est pas défini dans metadata, c'est un message stocké
          isStreaming: metadata?.isStreaming ?? false
        };

        get().addMessage(conversationId, message);
        console.log(`🤖 AI message added: ${message.id} to conversation ${conversationId}`);
        
        // Verify storage immediately
        setTimeout(() => {
          const storedMessages = get().getMessages(conversationId);
          const isStored = storedMessages.some(m => m.id === message.id);
          console.log(`✅ AI message verification: ${isStored ? 'STORED' : 'NOT STORED'} - Total: ${storedMessages.length}`);
        }, 50);

        return { ...message, conversationId } as EnhancedMessage;
      },

      addSystemMessage: (conversationId: string, content: string) => {
        const message: Omit<EnhancedMessage, 'conversationId'> = {
          id: `system_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: 'system',
          content,
          timestamp: new Date(),
          metadata: { source: 'system' }
        };

        get().addMessage(conversationId, message);
        console.log(`⚙️ System message added: ${message.id} to conversation ${conversationId}`);
        return { ...message, conversationId } as EnhancedMessage;
      },

      updateMessage: (conversationId: string, messageId: string, updates: Partial<EnhancedMessage>) => {
        const { messages } = get();
        const conversationMessages = messages.get(conversationId) || [];
        const messageIndex = conversationMessages.findIndex(m => m.id === messageId);

        if (messageIndex === -1) {
          console.warn(`❌ Message ${messageId} not found in conversation ${conversationId}`);
          return false;
        }

        set((state) => {
          const newMessages = new Map(state.messages);
          const updatedMessages = [...conversationMessages];
          updatedMessages[messageIndex] = {
            ...updatedMessages[messageIndex],
            ...updates,
            timestamp: updates.timestamp || updatedMessages[messageIndex].timestamp // Preserve original timestamp unless explicitly updated
          };
          newMessages.set(conversationId, updatedMessages);

          return {
            messages: newMessages,
            lastSyncTime: new Date()
          };
        });

        console.log(`🔄 Message ${messageId} updated in conversation ${conversationId}`);
        return true;
      },

      getMessages: (conversationId: string) => {
        const { messages } = get();
        return messages.get(conversationId) || EMPTY_MESSAGES_ARRAY;
      },

      clearMessages: (conversationId: string) => {
        const { conversations } = get();
        const conversation = conversations.get(conversationId);
        
        if (!conversation) return;

        set((state) => {
          const newMessages = new Map(state.messages);
          const newConversations = new Map(state.conversations);
          
          newMessages.set(conversationId, []);
          newConversations.set(conversationId, {
            ...conversation,
            lastMessage: '',
            messageCount: 0,
            updatedAt: new Date(),
            aiContext: {
              ...conversation.aiContext,
              messageHistory: [],
              currentTopic: undefined,
              lastContextUpdate: new Date()
            }
          });

          return {
            conversations: newConversations,
            messages: newMessages,
            lastSyncTime: new Date()
          };
        });
      },

      // AI Context Management
      buildAIContext: (conversationId: string) => {
        const { conversations, messages } = get();
        const conversation = conversations.get(conversationId);
        const conversationMessages = messages.get(conversationId) || [];
        
        if (!conversation) {
          return {
            systemPrompt: DEFAULT_SYSTEM_PROMPT,
            messageHistory: [],
            metadata: {}
          };
        }

        // Build message history for AI (last 20 messages to avoid token limits)
        const recentMessages = conversationMessages
          .slice(-20)
          .filter(msg => msg.type !== 'system')
          .map(msg => ({
            role: msg.type === 'user' ? 'user' as const : 'assistant' as const,
            content: msg.content
          }));

        // Enhanced system prompt with context
        let contextualPrompt = DEFAULT_SYSTEM_PROMPT;
        
        if (conversation.context.courseId) {
          contextualPrompt += `\n\nContexte actuel : Tu aides dans le cours ID ${conversation.context.courseId}.`;
        }
        
        if (conversation.aiContext.userPreferences?.language) {
          contextualPrompt += `\nLangue préférée de l'utilisateur : ${conversation.aiContext.userPreferences.language}.`;
        }
        
        if (conversation.aiContext.userPreferences?.level) {
          contextualPrompt += `\nNiveau de l'utilisateur : ${conversation.aiContext.userPreferences.level}.`;
        }
        
        if (conversation.aiContext.currentTopic) {
          contextualPrompt += `\nSujet actuel de conversation : ${conversation.aiContext.currentTopic}.`;
        }

        return {
          systemPrompt: contextualPrompt,
          messageHistory: recentMessages,
          metadata: {
            conversationId,
            courseId: conversation.context.courseId,
            messageCount: conversationMessages.length,
            userPreferences: conversation.aiContext.userPreferences,
            lastUpdate: conversation.aiContext.lastContextUpdate
          }
        };
      },

      updateAIContext: (conversationId: string, newMessage: EnhancedMessage) => {
        const { conversations } = get();
        const conversation = conversations.get(conversationId);
        
        if (!conversation) return;

        set((state) => {
          const newConversations = new Map(state.conversations);
          
          // Extract topic from message content (simple keyword detection)
          let detectedTopic = conversation.aiContext.currentTopic;
          const content = newMessage.content.toLowerCase();
          
          if (content.includes('grammaire') || content.includes('grammar')) {
            detectedTopic = 'grammaire';
          } else if (content.includes('vocabulaire') || content.includes('vocabulary')) {
            detectedTopic = 'vocabulaire';  
          } else if (content.includes('conjugaison') || content.includes('conjugation')) {
            detectedTopic = 'conjugaison';
          } else if (content.includes('prononciation') || content.includes('pronunciation')) {
            detectedTopic = 'prononciation';
          }

          // Update conversation AI context
          const updatedConversation = {
            ...conversation,
            aiContext: {
              ...conversation.aiContext,
              currentTopic: detectedTopic,
              messageHistory: [
                ...conversation.aiContext.messageHistory.slice(-10), // Keep last 10 summaries
                `${newMessage.type}: ${newMessage.content.substring(0, 100)}...`
              ].slice(-10),
              lastContextUpdate: new Date()
            }
          };
          
          newConversations.set(conversationId, updatedConversation);

          return {
            conversations: newConversations,
            lastSyncTime: new Date()
          };
        });
      },

      // Getters
      getActiveConversation: () => {
        const { conversations, activeConversationId } = get();
        if (!activeConversationId) return null;
        return conversations.get(activeConversationId) || null;
      },

      getConversationsList: () => {
        const { conversations } = get();
        return Array.from(conversations.values()).sort(
          (a, b) => getTimestamp(b.lastMessageTime) - getTimestamp(a.lastMessageTime)
        );
      },

      getStorageStats: () => {
        const { conversations, messages } = get();
        const totalMessages = Array.from(messages.values()).reduce(
          (sum, msgs) => sum + msgs.length, 
          0
        );
        
        // Estimate storage size (rough calculation)
        const storageSize = JSON.stringify({
          conversations: Array.from(conversations.entries()),
          messages: Array.from(messages.entries())
        }).length;

        return {
          totalConversations: conversations.size,
          totalMessages,
          storageSize: Math.round(storageSize / 1024) // KB
        };
      },

      // Internal methods
      _recomputeSortedConversations: () => {
        const { conversations } = get();
        const sorted = Array.from(conversations.values()).sort(
          (a, b) => getTimestamp(b.lastMessageTime) - getTimestamp(a.lastMessageTime)
        );
        set({ sortedConversations: sorted });
      },

      // Utility Actions
      cleanup: () => {
        const { conversations } = get();
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        let cleanedCount = 0;

        set((state) => {
          const newConversations = new Map(state.conversations);
          const newMessages = new Map(state.messages);
          const toDelete: string[] = [];

          newConversations.forEach((conv) => {
            if (getTimestamp(conv.lastMessageTime) < thirtyDaysAgo.getTime() && conv.messageCount === 0) {
              toDelete.push(conv.id);
            }
          });

          toDelete.forEach(id => {
            newConversations.delete(id);
            newMessages.delete(id);
            cleanedCount++;
          });

          const sortedConversations = Array.from(newConversations.values()).sort(
            (a, b) => getTimestamp(b.lastMessageTime) - getTimestamp(a.lastMessageTime)
          );

          return {
            conversations: newConversations,
            messages: newMessages,
            sortedConversations,
            lastSyncTime: new Date()
          };
        });

        return cleanedCount;
      },

      exportConversation: (conversationId: string) => {
        const { conversations, messages } = get();
        const conversation = conversations.get(conversationId);
        const conversationMessages = messages.get(conversationId);

        if (!conversation || !conversationMessages) return null;

        return JSON.stringify({
          conversation,
          messages: conversationMessages,
          exportedAt: new Date().toISOString(),
          version: '1.0'
        }, null, 2);
      },

      importConversation: (data: string) => {
        try {
          const parsed = JSON.parse(data);
          const { conversation, messages: importedMessages } = parsed;

          if (!conversation || !importedMessages) return false;

          set((state) => {
            const newConversations = new Map(state.conversations);
            const newMessages = new Map(state.messages);
            
            newConversations.set(conversation.id, {
              ...conversation,
              lastMessageTime: new Date(conversation.lastMessageTime),
              createdAt: new Date(conversation.createdAt),
              updatedAt: new Date(conversation.updatedAt),
              aiContext: {
                ...conversation.aiContext,
                lastContextUpdate: new Date(conversation.aiContext.lastContextUpdate)
              }
            });
            
            newMessages.set(conversation.id, importedMessages.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp)
            })));

            const sortedConversations = Array.from(newConversations.values()).sort(
              (a, b) => getTimestamp(b.lastMessageTime) - getTimestamp(a.lastMessageTime)
            );
            
            return {
              conversations: newConversations,
              messages: newMessages,
              sortedConversations,
              lastSyncTime: new Date()
            };
          });

          return true;
        } catch (error) {
          console.error('Failed to import conversation:', error);
          return false;
        }
      },

      reset: () => {
        set({
          conversations: new Map(),
          messages: new Map(),
          sortedConversations: [],
          activeConversationId: null,
          isLoading: false,
          lastSyncTime: null
        });
      }
    }),
    {
      name: 'openkola-chat-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        conversations: Array.from(state.conversations.entries()),
        messages: Array.from(state.messages.entries()),
        activeConversationId: state.activeConversationId,
        lastSyncTime: state.lastSyncTime
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.log('An error happened during hydration', error);
          return;
        }
        if (state) {
          // Restore Maps and convert dates for conversations
          const conversationsMap = new Map(state.conversations as any);
          conversationsMap.forEach((conversation: any, conversationId: any) => {
            const updatedConversation = {
              ...conversation,
              lastMessageTime: new Date(conversation.lastMessageTime),
              createdAt: new Date(conversation.createdAt),
              updatedAt: new Date(conversation.updatedAt),
              aiContext: {
                ...conversation.aiContext,
                lastContextUpdate: new Date(conversation.aiContext?.lastContextUpdate || conversation.createdAt)
              }
            };
            conversationsMap.set(conversationId, updatedConversation);
          });
          state.conversations = conversationsMap as Map<string, EnhancedConversation>;
          
          // Restore messages and ensure isStreaming is properly set for stored messages
          const messagesMap = new Map(state.messages as any);
          messagesMap.forEach((messageArray: any, conversationId: any) => {
            const updatedMessages = messageArray.map((message: any) => ({
              ...message,
              // Ensure stored messages don't have typewriter effect
              isStreaming: message.isStreaming === true ? false : (message.isStreaming ?? false),
              timestamp: new Date(message.timestamp)
            }));
            messagesMap.set(conversationId, updatedMessages);
          });
          state.messages = messagesMap as Map<string, EnhancedMessage[]>;
          
          state.sortedConversations = Array.from(state.conversations.values()).sort(
            (a, b) => getTimestamp(b.lastMessageTime) - getTimestamp(a.lastMessageTime)
          );
        }
      },
    }
  )
);

// Helper function
function generateTitle(context: ChatContext): string {
  if (context.courseId === 'catalog') {
    return 'Course Discovery Chat';
  } else if (context.courseId) {
    return `Course Chat`;
  }
  return 'New Conversation';
}

// Export utility hooks
export const useActiveConversation = () => {
  return useChatStore((state) => state.getActiveConversation());
};

export const useConversationMessages = (conversationId?: string): EnhancedMessage[] => {
  return useChatStore((state) => {
    if (!conversationId) return EMPTY_MESSAGES_ARRAY;
    
    // Get the actual array from the Map, or return a stable empty array reference
    const messages = state.messages.get(conversationId);
    return messages || EMPTY_MESSAGES_ARRAY;
  });
};

export const useConversationsList = (): EnhancedConversation[] => {
  return useChatStore((state) => state.sortedConversations);
};

// Message-specific hooks
export const useAddAIMessage = () => {
  return useChatStore((state) => state.addAIMessage);
};

export const useAddUserMessage = () => {
  return useChatStore((state) => state.addUserMessage);
};

export const useAddSystemMessage = () => {
  return useChatStore((state) => state.addSystemMessage);
};

export const useUpdateMessage = () => {
  return useChatStore((state) => state.updateMessage);
};

// AI Context hooks
export const useBuildAIContext = () => {
  return useChatStore((state) => state.buildAIContext);
};