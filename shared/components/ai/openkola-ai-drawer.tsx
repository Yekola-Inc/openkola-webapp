"use client";

import React, { useState, useRef, useEffect } from "react";
import { Card, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Chip } from "@heroui/chip";
import { Avatar } from "@heroui/avatar";
import { ScrollShadow } from "@heroui/scroll-shadow";
import { X, Send, Trash2, Bot, User, Sparkles } from "lucide-react";
import { useOpenKolaAI } from "@/contexts/openkola-ai-context";
import { motion, AnimatePresence } from "framer-motion";

export function OpenKolaAIDrawer() {
  const { isOpen, messages, isLoading, closeAI, sendMessage, clearChat } = useOpenKolaAI();
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const message = inputValue.trim();
    setInputValue("");
    await sendMessage(message);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const quickPrompts = [
    "Comment dit-on 'Bonjour' en anglais ?",
    "Aide-moi avec la conjugaison française",
    "Propose-moi un exercice de vocabulaire",
    "Explique-moi la différence entre 'ser' et 'estar'"
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-40"
            onClick={closeAI}
          />
          
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-background border-l border-divider z-50 shadow-2xl"
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-divider bg-gradient-to-r from-ai-100 to-accent-100 dark:from-ai-900/20 dark:to-accent-900/20">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar
                      size="sm"
                      className="bg-gradient-to-br from-ai-400 to-ai-600"
                      fallback={<Bot className="w-4 h-4 text-white" />}
                    />
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-success rounded-full border-2 border-background" />
                  </div>
                  <div>
                    <h3 className="font-ai-title font-semibold text-foreground flex items-center gap-1">
                      OpenKola AI
                      <Sparkles className="w-3 h-3 text-ai-500" />
                    </h3>
                    <p className="text-xs text-foreground-600">Assistant d'apprentissage</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    isIconOnly
                    variant="flat"
                    size="sm"
                    color="warning"
                    onPress={clearChat}
                    aria-label="Effacer la conversation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button
                    isIconOnly
                    variant="flat"
                    size="sm"
                    onPress={closeAI}
                    aria-label="Fermer"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <ScrollShadow className="flex-1 p-4 space-y-4">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                  >
                    <Avatar
                      size="sm"
                      className={message.role === "user" ? "bg-primary" : "bg-gradient-to-br from-ai-400 to-ai-600"}
                      fallback={
                        message.role === "user" ? 
                        <User className="w-3 h-3 text-white" /> : 
                        <Bot className="w-3 h-3 text-white" />
                      }
                    />
                    
                    <div className={`flex-1 max-w-[85%] ${message.role === "user" ? "text-right" : ""}`}>
                      <Card className={`${
                        message.role === "user" 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-default-100"
                      }`}>
                        <CardBody className="p-3">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">
                            {message.content}
                          </p>
                        </CardBody>
                      </Card>
                      <p className="text-xs text-foreground-500 mt-1 px-1">
                        {formatTime(message.timestamp)}
                      </p>
                    </div>
                  </motion.div>
                ))}
                
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-3"
                  >
                    <Avatar
                      size="sm"
                      className="bg-gradient-to-br from-ai-400 to-ai-600"
                      fallback={<Bot className="w-3 h-3 text-white" />}
                    />
                    <Card className="bg-default-100">
                      <CardBody className="p-3">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-ai-500 rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-ai-500 rounded-full animate-bounce delay-100" />
                          <div className="w-2 h-2 bg-ai-500 rounded-full animate-bounce delay-200" />
                        </div>
                      </CardBody>
                    </Card>
                  </motion.div>
                )}
                
                <div ref={messagesEndRef} />
              </ScrollShadow>

              {/* Quick Prompts */}
              {messages.length <= 1 && (
                <div className="p-4 border-t border-divider">
                  <p className="text-sm font-medium text-foreground-700 mb-2">Suggestions :</p>
                  <div className="flex flex-wrap gap-2">
                    {quickPrompts.map((prompt, index) => (
                      <Chip
                        key={index}
                        variant="flat"
                        color="primary"
                        className="cursor-pointer hover:bg-primary/20 transition-colors"
                        onClick={() => setInputValue(prompt)}
                        size="sm"
                      >
                        {prompt}
                      </Chip>
                    ))}
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="p-4 border-t border-divider bg-background/80 backdrop-blur-sm">
                <form onSubmit={handleSubmit} className="flex gap-2">
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Posez votre question..."
                    variant="bordered"
                    className="flex-1"
                    disabled={isLoading}
                    autoFocus
                  />
                  <Button
                    type="submit"
                    color="primary"
                    isIconOnly
                    isDisabled={!inputValue.trim() || isLoading}
                    isLoading={isLoading}
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
                
                <p className="text-xs text-foreground-500 mt-2 text-center">
                  OpenKola AI peut faire des erreurs. Vérifiez les informations importantes.
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}