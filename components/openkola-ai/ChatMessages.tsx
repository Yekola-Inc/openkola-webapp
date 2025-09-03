'use client';
import { useEffect, useRef, useState } from 'react';
import { useChatStore } from '@/lib/openkola-ai/store';
import { User, Eye, EyeOff } from 'lucide-react';
import Image from 'next/image';
import IntelligentInsights from './IntelligentInsights';

export default function ChatMessages() {
  const conv = useChatStore(s => s.getActive());
  const wsStatus = useChatStore(s => s.wsStatus);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [expandedInsights, setExpandedInsights] = useState<string | null>(null);

  useEffect(() => {
    // Scroll to bottom when messages change or when AI finishes responding
    const scrollToBottom = () => {
      if (scrollerRef.current) {
        const scrollContainer = scrollerRef.current;
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    };
    
    // Use a small delay to ensure DOM has updated
    const timeoutId = setTimeout(scrollToBottom, 100);
    
    return () => clearTimeout(timeoutId);
  }, [conv?.messages.length, wsStatus]);

  // Get the latest assistant message with intelligent data
  const latestIntelligentMessage = conv?.messages
    .filter(m => m.role === 'assistant' && (m.payload?.coachJSON || m.payload?.stateDelta?.learningProgress))
    .slice(-1)[0];

  if (!conv) return null;

  return (
    <div className="h-full flex flex-col relative">
      {/* Messages container with custom scrolling */}
      <div className="flex-1 relative">
        <div className="absolute inset-0 overflow-y-auto" ref={scrollerRef}>
          <div className="p-8 space-y-8">
            {conv.messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                <div className="w-16 h-16 bg-yellow-400 rounded-lg p-2 mb-6">
                  <div className="w-full h-full rounded-md overflow-hidden">
                    <Image
                      src="/openkola-ai.png"
                      alt="OpenKola AI"
                      width={64}
                      height={64}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <h3 className="text-2xl font-light text-black dark:text-white mb-4 tracking-tight">
                  Start a conversation
                </h3>
                <p className="text-gray-500 dark:text-[#71717A] max-w-md font-light leading-relaxed">
                  Ask me anything about African languages, get personalized lessons, or practice pronunciation.
                </p>
              </div>
            )}
            
            {conv.messages.map(m => (
              <div key={m.id} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className="w-8 h-8 flex-shrink-0 rounded-lg overflow-hidden">
                  {m.role === 'user' ? (
                    <div className="w-full h-full bg-gray-100 dark:bg-[#27272A] flex items-center justify-center">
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
                
                <div className={`flex-1 max-w-[85%] ${m.role === 'user' ? 'text-right' : ''}`}>
                  <div className={`rounded-lg p-4 ${
                    m.role === 'user' 
                      ? 'bg-black dark:bg-white text-white dark:text-black' 
                      : 'bg-gray-100 dark:bg-[#18181B] text-black dark:text-white'
                  }`}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap font-light">
                      {m.text}
                    </p>
                  </div>
                  
                  {/* AI Insights */}
                  {m.role === 'assistant' && (m.payload?.coachJSON || m.payload?.stateDelta?.learningProgress) && (
                    <div className="mt-4">
                      <button
                        onClick={() => setExpandedInsights(expandedInsights === m.id ? null : m.id)}
                        className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-[#27272A] text-black dark:text-white rounded text-sm font-medium hover:bg-gray-200 dark:hover:bg-[#3F3F46] transition-colors duration-200"
                      >
                        {expandedInsights === m.id ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        {expandedInsights === m.id ? 'Hide' : 'Show'} AI Insights
                      </button>
                      {expandedInsights === m.id && (
                        <div className="mt-3 p-4 rounded-lg bg-gray-50 dark:bg-[#18181B] border border-gray-200 dark:border-[#27272A]">
                          <IntelligentInsights
                            coachJSON={m.payload?.coachJSON}
                            learningProgress={m.payload?.stateDelta?.learningProgress}
                            onExerciseStart={(exercise) => {
                              console.log('Starting exercise:', exercise);
                            }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                  
                  <p className="text-xs text-gray-400 dark:text-[#71717A] mt-2 px-1 font-medium">
                    {new Date().toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </p>
                </div>
              </div>
            ))}
            
            {/* Thinking indicator */}
            {wsStatus === 'thinking' && (
              <div className="flex gap-4">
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
              </div>
            )}
            
            {/* Bottom spacer */}
            <div className="h-8" />
          </div>
        </div>
      </div>
    </div>
  );
}