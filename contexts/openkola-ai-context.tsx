"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface OpenKolaAIContextType {
  isOpen: boolean;
  messages: ChatMessage[];
  isLoading: boolean;
  openAI: () => void;
  closeAI: () => void;
  sendMessage: (content: string) => Promise<void>;
  clearChat: () => void;
}

const OpenKolaAIContext = createContext<OpenKolaAIContextType | undefined>(undefined);

function OpenKolaAIProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant", 
      content: "Bonjour ! Je suis OpenKola AI, votre assistant pour apprendre les langues. Comment puis-je vous aider aujourd'hui ?",
      timestamp: new Date()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const openAI = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeAI = useCallback(() => {
    setIsOpen(false);
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/v1/openkola-ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(msg => ({
            role: msg.role,
            content: msg.content
          }))
        })
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la communication avec l'AI");
      }

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Erreur AI:", error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Désolé, une erreur s'est produite. Veuillez réessayer.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [messages]);

  const clearChat = useCallback(() => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: "Bonjour ! Je suis OpenKola AI, votre assistant pour apprendre les langues. Comment puis-je vous aider aujourd'hui ?",
        timestamp: new Date()
      }
    ]);
  }, []);

  const value: OpenKolaAIContextType = {
    isOpen,
    messages,
    isLoading,
    openAI,
    closeAI,
    sendMessage,
    clearChat
  };

  return (
    <OpenKolaAIContext.Provider value={value}>
      {children}
    </OpenKolaAIContext.Provider>
  );
}

function useOpenKolaAI() {
  const context = useContext(OpenKolaAIContext);
  if (!context) {
    throw new Error("useOpenKolaAI must be used within an OpenKolaAIProvider");
  }
  return context;
}

export { OpenKolaAIProvider, useOpenKolaAI };