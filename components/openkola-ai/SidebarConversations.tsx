'use client';
import { useChatStore } from '@/lib/openkola-ai/store';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function SidebarConversations() {
  const { conversations, activeId, setActiveConversation, createConversation, removeConversation } = useChatStore();
  const [filter, setFilter] = useState('');

  const filtered = conversations.filter(c => c.title.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="h-full flex flex-col">
      {/* New Chat Button */}
      <div className="p-6">
        <button
          onClick={() => createConversation('New Chat')}
          className="w-full bg-black dark:bg-white text-white dark:text-black rounded-lg p-3 flex items-center justify-center gap-2 hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors duration-200 font-medium"
        >
          <Plus className="w-4 h-4" />
          <span className="font-light tracking-tight">New Chat</span>
        </button>
      </div>

      {/* Search */}
      <div className="px-6 pb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-[#71717A]" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-[#27272A] border border-gray-200 dark:border-[#3F3F46] rounded-lg text-sm text-black dark:text-white placeholder-gray-400 dark:placeholder-[#71717A] focus:outline-none focus:border-black dark:focus:border-white transition-colors duration-200 font-light"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-6 space-y-1 pb-6">
          {filtered.length === 0 && !filter && (
            <div className="text-center py-12">
              <div className="w-12 h-12 bg-gray-100 dark:bg-[#27272A] rounded-lg flex items-center justify-center mx-auto mb-4">
                <div className="w-6 h-6 bg-gray-400 dark:bg-[#71717A] rounded-sm opacity-60" />
              </div>
              <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
                No conversations yet
              </p>
              <p className="text-xs text-gray-400 dark:text-[#71717A] mt-1 font-light">
                Start a new chat to begin
              </p>
            </div>
          )}
          
          {filtered.length === 0 && filter && (
            <div className="text-center py-12">
              <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
                No conversations match "{filter}"
              </p>
            </div>
          )}
          
          {filtered.map(c => (
            <div key={c.id} className="group">
              <div 
                className={`relative p-4 rounded-lg cursor-pointer transition-all duration-200 border ${
                  c.id === activeId
                    ? 'bg-gray-100 dark:bg-[#18181B] border-gray-200 dark:border-[#3F3F46]'
                    : 'hover:bg-gray-50 dark:hover:bg-[#18181B]/50 border-transparent'
                }`}
                onClick={() => setActiveConversation(c.id)}
              >
                {/* Active indicator */}
                {c.id === activeId && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-black dark:bg-white rounded-r" />
                )}
                
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0 mr-3">
                    <h4 className={`text-sm truncate font-light tracking-tight ${
                      c.id === activeId
                        ? 'text-black dark:text-white'
                        : 'text-gray-900 dark:text-[#A1A1AA]'
                    }`}>
                      {c.title}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-[#71717A] mt-1 font-light">
                      {(() => {
                        if (!c.createdAt) return 'Now';
                        try {
                          const date = new Date(c.createdAt);
                          const now = new Date();
                          const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);
                          
                          if (diffInMinutes < 1) return 'Just now';
                          if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
                          if (diffInMinutes < 1440) {
                            const hours = Math.floor(diffInMinutes / 60);
                            return `${hours}h ago`;
                          }
                          
                          return date.toLocaleDateString('en-US', {
                            day: 'numeric',
                            month: 'short'
                          });
                        } catch (e) {
                          return 'Today';
                        }
                      })()}
                    </p>
                  </div>
                  
                  {/* Delete button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeConversation(c.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded-md text-gray-400 dark:text-[#71717A] hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#27272A] transition-all duration-200"
                    title="Delete conversation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}