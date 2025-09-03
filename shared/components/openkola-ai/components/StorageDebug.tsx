"use client";

import React, { useState, useEffect } from 'react';
import { ChatStorage } from '../utils/storage';
import { Icons } from '@/shared/components/icons';
import { cn } from '@/lib/utils';

interface StorageDebugProps {
  courseId: string;
  userId: string;
  isVisible?: boolean;
  onToggle?: () => void;
  className?: string;
}

export function StorageDebug({
  courseId,
  userId,
  isVisible = false,
  onToggle,
  className
}: StorageDebugProps) {
  const [storageInfo, setStorageInfo] = useState<{ messageCount: number; sizeKB: number; lastCleanup: Date | null }>({ messageCount: 0, sizeKB: 0, lastCleanup: null });
  const storage = ChatStorage.getInstance();

  const refreshInfo = () => {
    const info = storage.getStorageInfo(courseId, userId);
    setStorageInfo(info);
  };

  const handleCleanup = () => {
    const removed = storage.cleanupMessages(courseId, userId);
    alert(`Cleaned up ${removed} old/duplicate messages`);
    refreshInfo();
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all chat history?')) {
      storage.clearMessages(courseId, userId);
      refreshInfo();
    }
  };

  const handleExport = () => {
    const data = storage.exportMessages(courseId, userId);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `openkola-ai-chat-${courseId}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (isVisible) {
      refreshInfo();
      const interval = setInterval(refreshInfo, 5000); // Refresh every 5 seconds
      return () => clearInterval(interval);
    }
  }, [isVisible, courseId, userId]);

  if (!isVisible) {
    return (
      <button
        onClick={onToggle}
        className="fixed bottom-4 right-4 p-2 bg-gray-800 text-white rounded-full shadow-lg hover:bg-gray-700 transition-colors z-50"
        title="Storage Debug"
      >
        <Icons.settings className="w-4 h-4" />
      </button>
    );
  }

  return (
    <div className={cn(
      "fixed bottom-4 right-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg p-4 z-50 w-80",
      className
    )}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white">Storage Debug</h3>
        <button
          onClick={onToggle}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
        >
          <Icons.close className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2 text-xs font-mono">
        <div className="flex justify-between">
          <span>Messages:</span>
          <span className="font-bold">{storageInfo.messageCount}</span>
        </div>
        <div className="flex justify-between">
          <span>Storage:</span>
          <span className="font-bold">{storageInfo.sizeKB} KB</span>
        </div>
        <div className="flex justify-between">
          <span>Course ID:</span>
          <span className="font-bold truncate ml-2">{courseId}</span>
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <button
          onClick={refreshInfo}
          className="flex-1 px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 transition-colors"
        >
          Refresh
        </button>
        <button
          onClick={handleCleanup}
          className="flex-1 px-2 py-1 bg-yellow-500 text-white rounded text-xs hover:bg-yellow-600 transition-colors"
        >
          Cleanup
        </button>
      </div>

      <div className="flex gap-2 mt-2">
        <button
          onClick={handleExport}
          className="flex-1 px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600 transition-colors"
        >
          Export
        </button>
        <button
          onClick={handleClearAll}
          className="flex-1 px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 transition-colors"
        >
          Clear All
        </button>
      </div>

      <div className="mt-3 p-2 bg-gray-100 dark:bg-gray-700 rounded text-xs">
        <div className="text-gray-600 dark:text-gray-400">Tips:</div>
        <ul className="text-gray-500 dark:text-gray-300 mt-1 space-y-1">
          <li>• Cleanup removes old offline messages</li>
          <li>• Storage is limited per tab/session</li>
          <li>• Offline messages aren't saved to prevent spam</li>
        </ul>
      </div>
    </div>
  );
}