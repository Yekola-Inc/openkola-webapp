"use client";

import React from "react";
import { Button } from "@heroui/button";
import { Bot, Sparkles } from "lucide-react";
import { useOpenKolaAI } from "@/contexts/openkola-ai-context";
import { motion } from "framer-motion";

export function OpenKolaAIFab() {
  const { openAI } = useOpenKolaAI();

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ 
        type: "spring", 
        stiffness: 200, 
        damping: 15,
        delay: 0.5
      }}
      className="fixed bottom-6 right-6 z-30"
    >
      <motion.div
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <Button
          onPress={openAI}
          className="w-14 h-14 rounded-full bg-gradient-to-br from-ai-400 to-ai-600 hover:from-ai-500 hover:to-ai-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 group"
          isIconOnly
          size="lg"
        >
          <div className="relative flex items-center justify-center">
            <Bot className="w-6 h-6 group-hover:scale-110 transition-transform duration-300" />
            <motion.div
              animate={{ 
                rotate: 360,
                scale: [1, 1.2, 1]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "linear"
              }}
              className="absolute -top-1 -right-1"
            >
              <Sparkles className="w-3 h-3 text-ai-200" />
            </motion.div>
          </div>
        </Button>
      </motion.div>

      {/* Tooltip animé */}
      <motion.div
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        className="absolute right-16 top-1/2 -translate-y-1/2 bg-black/80 text-white text-sm px-3 py-1 rounded-lg whitespace-nowrap pointer-events-none"
      >
        OpenKola AI
        <div className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-black/80" />
      </motion.div>
    </motion.div>
  );
}