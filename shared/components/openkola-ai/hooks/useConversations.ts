"use client";

import { useState, useEffect, useCallback } from 'react';
import { ConversationManager } from '../utils/conversationManager';
import { Conversation, Message, ChatContext } from '../types';

export function useConversations(userId: string, courseId: string = 'general') {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const manager = ConversationManager.getInstance(userId, courseId);

  // Load initial data
  useEffect(() => {
    setIsLoading(true);
    const loadedConversations = manager.getConversations();
    const activeId = manager.getActiveConversationId();
    
    setConversations(loadedConversations);
    setActiveConversationId(activeId);
    setIsLoading(false);
  }, [manager]);

  const refreshConversations = useCallback(() => {
    const updated = manager.getConversations();
    setConversations(updated);
  }, [manager]);

  const createConversation = useCallback((context: ChatContext, title?: string) => {
    const newConv = manager.createConversation(context, title);
    refreshConversations();
    return newConv;
  }, [manager, refreshConversations]);

  const deleteConversation = useCallback((id: string) => {
    const success = manager.deleteConversation(id);
    if (success) {
      refreshConversations();
      const newActiveId = manager.getActiveConversationId();
      setActiveConversationId(newActiveId);
    }
    return success;
  }, [manager, refreshConversations]);

  const switchConversation = useCallback((id: string) => {
    const success = manager.switchConversation(id);
    if (success) {
      setActiveConversationId(id);
      refreshConversations();
    }
    return success;
  }, [manager, refreshConversations]);

  const updateConversation = useCallback((id: string, updates: Partial<Conversation>) => {
    const success = manager.updateConversation(id, updates);
    if (success) {
      refreshConversations();
    }
    return success;
  }, [manager, refreshConversations]);

  const getActiveConversation = useCallback(() => {
    return manager.getActiveConversation();
  }, [manager]);

  const getConversationMessages = useCallback((id: string) => {
    return manager.getConversationMessages(id);
  }, [manager]);

  const addMessage = useCallback((conversationId: string, message: Message) => {
    console.log(`💾 useConversations.addMessage: Ajout de ${message.type} message (${message.id}) à conversation ${conversationId}`);
    manager.addMessage(conversationId, message);
    refreshConversations();
    
    // Vérifier que le message a été ajouté
    const messages = manager.getConversationMessages(conversationId);
    const added = messages.find(m => m.id === message.id);
    console.log(`🔍 Vérification stockage: Message ${message.id} ${added ? 'TROUVÉ' : 'NON TROUVÉ'} dans ${messages.length} messages`);
  }, [manager, refreshConversations]);

  const clearConversationMessages = useCallback((conversationId: string) => {
    manager.clearConversationMessages(conversationId);
    refreshConversations();
  }, [manager, refreshConversations]);

  const renameConversation = useCallback((id: string, newTitle: string) => {
    return updateConversation(id, { title: newTitle });
  }, [updateConversation]);

  // Auto-create first conversation if none exists
  useEffect(() => {
    if (!isLoading && conversations.length === 0) {
      const defaultContext: ChatContext = {
        userId,
        courseId: 'general'
      };
      const firstConv = createConversation(defaultContext, 'Welcome Chat');
      switchConversation(firstConv.id);
    }
  }, [isLoading, conversations.length, userId, createConversation, switchConversation]);

  return {
    conversations,
    activeConversationId,
    isLoading,
    createConversation,
    deleteConversation,
    switchConversation,
    updateConversation,
    renameConversation,
    getActiveConversation,
    getConversationMessages,
    addMessage,
    clearConversationMessages,
    refreshConversations
  };
}