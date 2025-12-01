'use client';
import { useEffect, useState } from 'react';
import { Menu, X, BookOpen } from 'lucide-react';
import Image from 'next/image';
import { useChatStore } from '@/lib/openkola-ai/store';
import { useWs } from '@/lib/openkola-ai/wsClient';
import SidebarConversations from '@/components/openkola-ai/SidebarConversations';
import ChatMessages from '@/components/openkola-ai/ChatMessages';
import CourseSelectionCard from '@/components/openkola-ai/CourseSelectionCard';
import Composer from '@/components/openkola-ai/Composer';
import ToastContainer from '@/components/openkola-ai/ToastContainer';

export default function OpenKolaAIPage() {
  const activeId = useChatStore(s => s.activeId);
  const conv = useChatStore(s => s.getActive());
  const wsStatus = useChatStore(s => s.wsStatus);
  const createConversation = useChatStore(s => s.createConversation);
  const { requestHistory } = useWs(activeId);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isCoursePanelOpen, setIsCoursePanelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'course'>('chat');

  // Create conversation on first load if none exists
  useEffect(() => {
    if (!activeId) {
      createConversation('New chat');
    }
  }, [activeId, createConversation]);

  // Request history only when conversation is empty (first load from server)
  // Don't request history when switching between conversations - use localStorage data
  useEffect(() => {
    if (activeId && conv && conv.messages.length === 0) {
      requestHistory();
    }
  }, [activeId]);

  // Close mobile sidebar when conversation changes
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [activeId]);

  const connectionStatus = {
    idle: { color: 'bg-gray-400', text: 'Connecting...' },
    connecting: { color: 'bg-yellow-400 animate-pulse', text: 'Connecting...' },
    connected: { color: 'bg-green-500', text: 'Connected' },
    thinking: { color: 'bg-blue-500 animate-pulse', text: 'Thinking...' },
    error: { color: 'bg-red-500', text: 'Disconnected' }
  }[wsStatus] || { color: 'bg-gray-400', text: 'Unknown' };

  return (
    <div className="flex h-full bg-white dark:bg-[#0E0E10] overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed top-16 inset-x-0 bottom-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar - Conversations */}
      <aside className={`
        fixed lg:relative top-16 lg:top-0 bottom-0 left-0 z-50 lg:z-auto
        w-72 bg-white dark:bg-[#0E0E10] border-r border-gray-200 dark:border-[#1F1F23]
        transform transition-transform duration-300 ease-in-out
        ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-gray-200 dark:border-[#1F1F23]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-yellow-400 rounded-lg p-0.5 flex-shrink-0">
              <Image
                src="/openkola-ai.png"
                alt="OpenKola AI"
                width={28}
                height={28}
                className="w-full h-full object-cover rounded-md"
              />
            </div>
            <span className="font-semibold text-black dark:text-white">OpenKola</span>
          </div>
          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="lg:hidden p-1.5 text-gray-500 hover:text-black dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="h-[calc(100%-3.5rem)] overflow-hidden">
          <SidebarConversations />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Compact Header */}
        <header className="h-14 flex items-center justify-between px-4 border-b border-gray-200 dark:border-[#1F1F23] bg-white dark:bg-[#0E0E10]">
          <div className="flex items-center gap-3">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-1.5 text-gray-500 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#1F1F23] rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Conversation Title */}
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="text-sm font-medium text-black dark:text-white truncate max-w-[200px] sm:max-w-none">
                {conv?.title || 'New Chat'}
              </h1>

              {/* Course Badge */}
              {conv?.courseContext && (
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs rounded-full">
                  <BookOpen className="w-3 h-3" />
                  {conv.courseContext.title?.substring(0, 20) || 'Course'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Connection Status */}
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-full bg-gray-100 dark:bg-[#1F1F23]">
              <div className={`w-2 h-2 rounded-full ${connectionStatus.color}`} />
              <span className="text-xs text-gray-600 dark:text-gray-400">{connectionStatus.text}</span>
            </div>

            {/* Mobile Status Dot */}
            <div className={`sm:hidden w-2 h-2 rounded-full ${connectionStatus.color}`} />

            {/* Course Panel Toggle (Mobile) */}
            <button
              onClick={() => setIsCoursePanelOpen(!isCoursePanelOpen)}
              className={`lg:hidden p-1.5 rounded-lg transition-colors ${
                isCoursePanelOpen
                  ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                  : 'text-gray-500 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#1F1F23]'
              }`}
            >
              <BookOpen className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Messages Column */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Messages */}
            <div className="flex-1 overflow-hidden bg-gray-50 dark:bg-[#18181B]">
              <ChatMessages />
            </div>

            {/* Composer */}
            <div className="border-t border-gray-200 dark:border-[#1F1F23] bg-white dark:bg-[#0E0E10]">
              <Composer />
            </div>
          </div>

          {/* Right Panel - Course Selection (Desktop) */}
          <aside className="hidden lg:flex w-72 xl:w-80 border-l border-gray-200 dark:border-[#1F1F23] bg-white dark:bg-[#0E0E10] flex-col">
            <CourseSelectionCard />
          </aside>
        </div>
      </main>

      {/* Mobile Course Panel (Slide-up) */}
      {isCoursePanelOpen && (
        <>
          <div
            className="fixed top-16 inset-x-0 bottom-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setIsCoursePanelOpen(false)}
          />
          <div className="fixed inset-x-0 bottom-0 z-50 lg:hidden bg-white dark:bg-[#0E0E10] rounded-t-2xl max-h-[60vh] flex flex-col animate-in slide-in-from-bottom duration-300">
            {/* Drag handle */}
            <div className="flex justify-center py-2">
              <div className="w-10 h-1 bg-gray-300 dark:bg-gray-600 rounded-full" />
            </div>
            <div className="flex-1 overflow-hidden">
              <CourseSelectionCard onCourseSelect={() => setIsCoursePanelOpen(false)} />
            </div>
          </div>
        </>
      )}

      {/* Toast Notifications */}
      <ToastContainer />
    </div>
  );
}
