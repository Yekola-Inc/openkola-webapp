"use client";

import React, { useState } from 'react';
import { Conversation } from '../types';
import { Icons } from '@/shared/components/icons';
import { cn } from '@/lib/utils';

interface ConversationSidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onConversationSelect: (conversationId: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (conversationId: string) => void;
  onRenameConversation: (conversationId: string, newTitle: string) => void;
  className?: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function ConversationSidebar({
  conversations,
  activeConversationId,
  onConversationSelect,
  onNewConversation,
  onDeleteConversation,
  onRenameConversation,
  className,
  isCollapsed = false,
  onToggleCollapse
}: ConversationSidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleRename = (conversation: Conversation) => {
    setEditingId(conversation.id);
    setEditingTitle(conversation.title);
  };

  const handleSaveRename = () => {
    if (editingId && editingTitle.trim()) {
      onRenameConversation(editingId, editingTitle.trim());
    }
    setEditingId(null);
    setEditingTitle('');
  };

  const handleCancelRename = () => {
    setEditingId(null);
    setEditingTitle('');
  };

  const formatLastMessageTime = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date.toLocaleDateString();
  };

  const sortedConversations = [...conversations].sort((a, b) => 
    new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
  );

  if (isCollapsed) {
    return (
      <div className={cn(
        "flex flex-col bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-full",
        "w-16",
        className
      )}>
        {/* Header */}
        <div className="flex items-center justify-center p-4 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={onToggleCollapse}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Expand sidebar"
          >
            <Icons.menu className="w-5 h-5" />
          </button>
        </div>

        {/* New conversation button */}
        <div className="p-2">
          <button
            onClick={onNewConversation}
            className="w-full p-3 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors flex items-center justify-center"
            title="New conversation"
          >
            <Icons.plus className="w-5 h-5" />
          </button>
        </div>

        {/* Conversation indicators */}
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {sortedConversations.slice(0, 8).map((conversation) => (
            <button
              key={conversation.id}
              onClick={() => onConversationSelect(conversation.id)}
              className={cn(
                "w-full h-12 rounded-lg flex items-center justify-center relative transition-colors",
                conversation.id === activeConversationId
                  ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                  : "hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
              )}
              title={conversation.title}
            >
              <div className="w-3 h-3 bg-current rounded-full opacity-60" />
              {conversation.messageCount > 0 && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 text-white text-xs rounded-full flex items-center justify-center">
                  {conversation.messageCount > 99 ? '99+' : conversation.messageCount}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex flex-col bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-full",
      "w-80",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white font-mono">
          Conversations
        </h2>
        <button
          onClick={onToggleCollapse}
          className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
          title="Collapse sidebar"
        >
          <Icons.chevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* New conversation button */}
      <div className="p-4">
        <button
          onClick={onNewConversation}
          className="w-full p-3 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors flex items-center gap-2 font-mono"
        >
          <Icons.plus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {sortedConversations.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400 font-mono text-sm">
            No conversations yet.
            <br />
            Start a new chat above!
          </div>
        ) : (
          <div className="space-y-2">
            {sortedConversations.map((conversation) => (
              <div
                key={conversation.id}
                className={cn(
                  "group relative rounded-lg border transition-all",
                  conversation.id === activeConversationId
                    ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700"
                    : "bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
                )}
                onMouseEnter={() => setHoveredId(conversation.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <button
                  onClick={() => onConversationSelect(conversation.id)}
                  className="w-full p-3 text-left"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      {editingId === conversation.id ? (
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onBlur={handleSaveRename}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveRename();
                            if (e.key === 'Escape') handleCancelRename();
                          }}
                          className="w-full bg-transparent border-none outline-none font-mono text-sm font-medium text-gray-900 dark:text-white"
                          autoFocus
                          onClick={(e) => e.stopPropagation()}
                        />
                      ) : (
                        <h3 className="font-mono text-sm font-medium text-gray-900 dark:text-white truncate">
                          {conversation.title}
                        </h3>
                      )}
                      
                      {conversation.lastMessage && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-1 font-mono">
                          {conversation.lastMessage}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
                          {formatLastMessageTime(conversation.lastMessageTime)}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
                          {conversation.messageCount} messages
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      {conversation.id === activeConversationId && (
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                      )}
                    </div>
                  </div>
                </button>

                {/* Action buttons */}
                {(hoveredId === conversation.id || editingId === conversation.id) && (
                  <div className="absolute top-2 right-2 flex gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRename(conversation);
                      }}
                      className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
                      title="Rename conversation"
                    >
                      <Icons.edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('Delete this conversation?')) {
                          onDeleteConversation(conversation.id);
                        }
                      }}
                      className="p-1 hover:bg-red-200 dark:hover:bg-red-600 rounded transition-colors text-red-600 dark:text-red-400"
                      title="Delete conversation"
                    >
                      <Icons.delete className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}