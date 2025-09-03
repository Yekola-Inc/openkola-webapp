'use client';
import { useState, useEffect } from 'react';
import { useChatStore } from '@/lib/openkola-ai/store';
import { useWs } from '@/lib/openkola-ai/wsClient';
import { Send } from 'lucide-react';

export default function Composer() {
  const activeId = useChatStore(s => s.activeId);
  const conv = useChatStore(s => s.getActive());
  const addUserMessage = useChatStore(s => s.addUserMessage);
  const updateConversation = useChatStore(s => s.updateConversation);
  const { sendUserMessage, setCourseContext } = useWs(activeId);
  const [value, setValue] = useState('');

  // Envoyer le contexte de cours au WebSocket quand la conversation a un contexte
  useEffect(() => {
    if (activeId && conv?.courseContext) {
      console.log('[COMPOSER] Sending course context to WebSocket:', JSON.stringify(conv.courseContext, null, 2));
      setCourseContext(conv.courseContext);
    }
  }, [activeId, conv?.courseContext, setCourseContext]);

  const onSend = () => {
    if (!value.trim() || !activeId) return;
    
    // Si c'est le premier message, utiliser comme titre
    if (conv && conv.messages.length === 0) {
      // Limiter le titre à 50 caractères avec ellipsis si nécessaire
      const title = value.trim().length > 50 
        ? value.trim().substring(0, 47) + '...' 
        : value.trim();
      updateConversation(activeId, { title });
    }
    
    if (activeId) addUserMessage(activeId, value.trim());
    sendUserMessage(value.trim(), '');
    setValue('');
  };

  return (
    <div className="p-6">
      <div className="relative">
        {/* Input container - Vapi style */}
        <div className="flex gap-3">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Message OpenKola AI..."
            onKeyDown={(e) => { 
              if (e.key === 'Enter' && !e.shiftKey) { 
                e.preventDefault(); 
                onSend(); 
              } 
            }}
            className="flex-1 px-4 py-3 bg-white dark:bg-[#0E0E13] border border-gray-200 dark:border-[#27272A] rounded-lg text-sm text-black dark:text-white placeholder-gray-400 dark:placeholder-[#71717A] focus:outline-none focus:border-black dark:focus:border-white transition-colors duration-200 font-light"
          />
          
          <button
            onClick={onSend}
            disabled={!value.trim()}
            className="w-10 h-10 flex items-center justify-center bg-black dark:bg-white text-white dark:text-black rounded-lg hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Send (Enter)"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        
        {/* Quick suggestions - only show on empty conversation */}
        {!conv?.messages?.length && (
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              "Teach me Lingala basics",
              "How do you say hello in Swahili?",
              "Help me with pronunciation",
              "Tell me about African cultures"
            ].map((suggestion, i) => (
              <button
                key={i}
                onClick={() => {
                  setValue(suggestion);
                  // Auto-send the suggestion
                  setTimeout(() => {
                    if (conv && conv.messages.length === 0) {
                      const title = suggestion.length > 50 
                        ? suggestion.substring(0, 47) + '...' 
                        : suggestion;
                      if (activeId) updateConversation(activeId, { title });
                    }
                    if (activeId) addUserMessage(activeId, suggestion);
                    sendUserMessage(suggestion, '');
                    setValue('');
                  }, 100);
                }}
                className="px-3 py-1 text-xs bg-gray-100 dark:bg-[#27272A] text-black dark:text-white rounded font-medium hover:bg-gray-200 dark:hover:bg-[#3F3F46] transition-colors duration-200"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
        
        <p className="text-xs text-gray-400 dark:text-[#71717A] mt-4 text-center font-light">
          OpenKola AI can make mistakes. Please verify important information.
        </p>
      </div>
    </div>
  );
}