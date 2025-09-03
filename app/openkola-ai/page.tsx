'use client';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, Minimize2, Maximize2 } from 'lucide-react';
import Image from 'next/image';
import { useChatStore } from '@/lib/openkola-ai/store';
import { useWs } from '@/lib/openkola-ai/wsClient';
import SidebarConversations from '@/components/openkola-ai/SidebarConversations';
import ChatMessages from '@/components/openkola-ai/ChatMessages';
import CourseSelectionCard from '@/components/openkola-ai/CourseSelectionCard';
import Composer from '@/components/openkola-ai/Composer';

export default function OpenKolaAIPage() {
  const activeId = useChatStore(s => s.activeId);
  const conv = useChatStore(s => s.getActive());
  const createConversation = useChatStore(s => s.createConversation);
  const { requestHistory } = useWs(activeId);
  
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  console.log('🏠 [PAGE] OpenKolaAIPage render - activeId:', activeId);

  useEffect(() => {
    console.log('🏠 [PAGE] useEffect triggered - activeId:', activeId);
    if (!activeId) {
      console.log('🏠 [PAGE] No activeId, creating new conversation...');
      const id = createConversation('New chat');
      console.log('🏠 [PAGE] Created conversation with id:', id);
      return;
    }
    console.log('🏠 [PAGE] ActiveId exists, requesting history...');
    requestHistory();
  }, [activeId]);

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsMinimized(false)}
          className="w-14 h-14 bg-yellow-400 rounded-lg p-1 hover:scale-105 transition-transform duration-200 shadow-lg"
        >
          <div className="w-full h-full rounded-md overflow-hidden">
            <Image
              src="/openkola-ai.png"
              alt="OpenKola AI"
              width={56}
              height={56}
              className="w-full h-full object-cover"
            />
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white dark:bg-[#0E0E13] relative overflow-hidden">
      {/* Header - Vapi style */}
      <div className="absolute top-0 left-0 right-0 z-20 bg-white dark:bg-[#0E0E13] border-b border-gray-200 dark:border-[#27272A]">
        <div className="flex items-center justify-between p-6">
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
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-[#0E0E13]" />
            </div>
            <div>
              <h1 className="text-2xl font-light text-black dark:text-white tracking-tight">
                OpenKola AI
              </h1>
              <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
                African Language Learning Assistant
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="w-8 h-8 flex items-center justify-center text-gray-400 dark:text-[#71717A] hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#18181B] transition-colors duration-200"
              aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsMinimized(true)}
              className="w-8 h-8 flex items-center justify-center text-gray-400 dark:text-[#71717A] hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#18181B] transition-colors duration-200"
              aria-label="Minimize"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex w-full pt-20">
        {/* Left Sidebar - Conversations */}
        <div className={`relative z-10 border-r border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] transition-all duration-300 ${
          isSidebarCollapsed ? 'w-16' : 'w-80'
        }`}>
          <div className="h-[calc(100vh-5rem)] overflow-hidden flex flex-col">
            {!isSidebarCollapsed && (
              <>
                <div className="p-6 border-b border-gray-200 dark:border-[#27272A]">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center">
                      <div className="w-4 h-4 bg-white dark:bg-black rounded-sm" />
                    </div>
                    <div>
                      <h2 className="text-lg font-light text-black dark:text-white tracking-tight">
                        Conversations
                      </h2>
                      <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
                        Your chat history
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <SidebarConversations />
                </div>
              </>
            )}
            {isSidebarCollapsed && (
              <div className="flex flex-col items-center py-6 gap-4">
                <div className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center">
                  <div className="w-4 h-4 bg-white dark:bg-black rounded-sm" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="h-[calc(100vh-5rem)] flex flex-col">
            {/* Chat Header */}
            <div className="p-6 border-b border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <h2 className="text-xl font-light text-black dark:text-white tracking-tight">
                    {conv?.title || 'New Conversation'}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1 bg-gray-100 dark:bg-[#27272A] rounded-full border border-gray-200 dark:border-[#3F3F46]">
                    <span className="text-xs font-medium text-gray-700 dark:text-[#A1A1AA] uppercase tracking-wider">
                      Online
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-hidden bg-gray-50 dark:bg-[#18181B]">
              <div className="h-full overflow-y-auto">
                <ChatMessages />
              </div>
            </div>

            {/* Composer */}
            <div className="border-t border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
              <Composer />
            </div>
          </div>
        </div>

        {/* Right Sidebar - Course Selection */}
        <div className="relative z-10 w-96 border-l border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
          <div className="h-[calc(100vh-5rem)] flex flex-col">
            <div className="h-full h-[calc(100vh-5rem)]">
              <div className="p-6 border-b border-gray-200 dark:border-[#27272A]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center">
                    <div className="w-4 h-4 bg-white dark:bg-black rounded-sm" />
                  </div>
                  <div>
                    <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
                      Course Context
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
                      Select learning material
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                <CourseSelectionCard />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}