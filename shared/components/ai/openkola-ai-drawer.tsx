"use client";

import React, { useState, useRef, useEffect } from "react";
import { Input } from "@heroui/input";
import { X, Send, Trash2, User, Mic, MicOff } from "lucide-react";
import Image from "next/image";
import { useOpenKolaAI } from "@/contexts/openkola-ai-context";
import { useAuth } from "@/contexts/auth-context";
import { motion, AnimatePresence } from "framer-motion";

export function OpenKolaAIDrawer() {
  const { user } = useAuth();
  
  // Don't render if no user is authenticated
  if (!user) {
    return null;
  }
  
  const { 
    isOpen, 
    messages, 
    isLoading, 
    closeAI, 
    sendMessage, 
    sendVoiceMessage,
    clearChat,
    isConnected,
    connectionError,
    quickReplies,
    progressData,
    completeExercise
  } = useOpenKolaAI();
  const [inputValue, setInputValue] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading || !isConnected) return;

    const message = inputValue.trim();
    setInputValue("");
    await sendMessage(message);
  };

  const handleQuickReply = async (reply: string) => {
    if (!isConnected || isLoading) return;
    await sendMessage(reply);
  };

  const toggleRecording = async () => {
    if (!isConnected) return;

    if (isRecording) {
      // Stop recording
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
    } else {
      // Start recording
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        const chunks: Blob[] = [];

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            chunks.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(chunks, { type: 'audio/webm' });
          await sendVoiceMessage(audioBlob);
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorderRef.current = mediaRecorder;
        mediaRecorder.start();
        setIsRecording(true);
      } catch (error) {
        console.error('Failed to start recording:', error);
      }
    }
  };

  const quickPrompts = [
    "How do you say 'Hello' in Lingala?",
    "Help me learn Swahili",
    "Give me a Yorùbá vocabulary exercise",
    "Teach me some phrases in Luba-Kasai"
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-40"
            onClick={closeAI}
          />
          
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-[#0E0E13] border-l border-gray-200 dark:border-[#27272A] z-50 transition-colors duration-200"
          >
            <div className="flex flex-col h-full">
              {/* Header - Vapi minimal style */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-[#27272A]">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-10 h-10 bg-yellow-400 rounded-lg p-1">
                      <div className="w-full h-full rounded-md overflow-hidden">
                        <Image
                          src="/openkola-ai.png"
                          alt="OpenKola AI"
                          width={40}
                          height={40}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    {isConnected && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-[#0E0E13]" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
                      OpenKola AI
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
                      {isConnected ? 'African Language Coach' : 'Connecting...'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={clearChat}
                    className="w-8 h-8 flex items-center justify-center text-gray-400 dark:text-[#71717A] hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#18181B] transition-colors duration-200"
                    aria-label="Clear conversation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={closeAI}
                    className="w-8 h-8 flex items-center justify-center text-gray-400 dark:text-[#71717A] hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#18181B] transition-colors duration-200"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Progress Indicator */}
              {progressData && (
                <div className="p-6 border-b border-gray-200 dark:border-[#27272A] bg-gray-50 dark:bg-[#18181B]">
                  <div className="text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-[#71717A] font-medium">Level</span>
                      <span className="text-black dark:text-white">{progressData.currentLevel}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-[#71717A] font-medium">Language</span>
                      <span className="text-black dark:text-white">{progressData.targetLanguage}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-[#71717A] font-medium">Accuracy</span>
                      <span className="text-black dark:text-white">{Math.round(progressData.accuracy * 100)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-[#71717A] font-medium">Streak</span>
                      <span className="text-black dark:text-white">{progressData.streakDays} days</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                {!isConnected && connectionError && (
                  <div className="border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
                    <p className="text-sm text-red-700 dark:text-red-400">
                      Connection error: {connectionError}
                    </p>
                  </div>
                )}

                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                  >
                    <div className="w-8 h-8 flex-shrink-0 rounded-lg overflow-hidden">
                      {message.role === "user" ? (
                        <div className="w-full h-full bg-gray-200 dark:bg-[#27272A] flex items-center justify-center">
                          <User className="w-4 h-4 text-black dark:text-white" />
                        </div>
                      ) : (
                        <div className="w-full h-full bg-yellow-400 rounded-lg p-0.5">
                          <div className="w-full h-full rounded-md overflow-hidden">
                            <Image
                              src="/openkola-ai.png"
                              alt="OpenKola AI"
                              width={32}
                              height={32}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className={`flex-1 max-w-[85%] ${message.role === "user" ? "text-right" : ""}`}>
                      <div className={`rounded-lg p-4 ${
                        message.role === "user" 
                          ? "bg-black dark:bg-white text-white dark:text-black" 
                          : "bg-gray-100 dark:bg-[#18181B] text-black dark:text-white"
                      }`}>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap font-light">
                          {message.content}
                        </p>
                      </div>
                      <p className="text-xs text-gray-400 dark:text-[#71717A] mt-2 px-1 font-medium">
                        {message.timestamp.toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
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
                    <div className="w-8 h-8 flex-shrink-0 bg-yellow-400 rounded-lg p-0.5">
                      <div className="w-full h-full rounded-md overflow-hidden">
                        <Image
                          src="/openkola-ai.png"
                          alt="OpenKola AI"
                          width={32}
                          height={32}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <div className="bg-gray-100 dark:bg-[#18181B] rounded-lg p-4">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 dark:bg-[#71717A] rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-gray-400 dark:bg-[#71717A] rounded-full animate-bounce delay-100" />
                        <div className="w-2 h-2 bg-gray-400 dark:bg-[#71717A] rounded-full animate-bounce delay-200" />
                      </div>
                    </div>
                  </motion.div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Replies */}
              {quickReplies.length > 0 && (
                <div className="p-6 border-t border-gray-200 dark:border-[#27272A]">
                  <p className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-4">Quick Replies</p>
                  <div className="flex flex-wrap gap-2">
                    {quickReplies.map((reply, index) => (
                      <button
                        key={index}
                        onClick={() => handleQuickReply(reply)}
                        className="px-3 py-1 bg-gray-100 dark:bg-[#27272A] text-black dark:text-white rounded text-sm font-medium hover:bg-gray-200 dark:hover:bg-[#3F3F46] transition-colors duration-200"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Prompts */}
              {messages.length <= 1 && (
                <div className="p-6 border-t border-gray-200 dark:border-[#27272A]">
                  <p className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-4">Suggestions</p>
                  <div className="flex flex-wrap gap-2">
                    {quickPrompts.map((prompt, index) => (
                      <button
                        key={index}
                        onClick={() => setInputValue(prompt)}
                        className="px-3 py-1 bg-gray-100 dark:bg-[#27272A] text-black dark:text-white rounded text-sm font-medium hover:bg-gray-200 dark:hover:bg-[#3F3F46] transition-colors duration-200"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="p-6 border-t border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
                <form onSubmit={handleSubmit} className="flex gap-3">
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={isConnected ? "Ask your question..." : "Connecting..."}
                    className="flex-1"
                    disabled={isLoading || !isConnected}
                    autoFocus
                    classNames={{
                      inputWrapper: "border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:border-gray-300 dark:hover:border-[#3F3F46] group-data-[focus=true]:border-black dark:group-data-[focus=true]:border-white"
                    }}
                  />
                  <button
                    type="button"
                    onClick={toggleRecording}
                    disabled={isLoading || !isConnected}
                    className={`w-10 h-10 flex items-center justify-center border border-gray-200 dark:border-[#27272A] transition-colors duration-200 disabled:opacity-50 ${
                      isRecording 
                        ? 'bg-red-500 text-white hover:bg-red-600' 
                        : 'bg-white dark:bg-[#0E0E13] text-black dark:text-white hover:bg-gray-50 dark:hover:bg-[#18181B]'
                    }`}
                  >
                    {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isLoading || !isConnected}
                    className="w-10 h-10 flex items-center justify-center bg-black dark:bg-white text-white dark:text-black hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors duration-200 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <div className="animate-spin w-4 h-4 border border-current border-t-transparent rounded-full" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </form>
                
                <p className="text-xs text-gray-400 dark:text-[#71717A] mt-4 text-center font-light">
                  OpenKola AI - Specialized coach for African languages
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}