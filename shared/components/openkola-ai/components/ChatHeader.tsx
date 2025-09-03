"use client";

import React from 'react';
import { Icons } from '@/shared/components/icons';
import { cn } from '@/lib/utils';

interface ChatHeaderProps {
  title?: string;
  subtitle?: string;
  onClose?: () => void;
  onMinimize?: () => void;
  onSettings?: () => void;
  showActions?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

export function ChatHeader({
  title = "OpenKola AI",
  subtitle = "AI Assistant",
  onClose,
  onMinimize,
  onSettings,
  showActions = true,
  className,
  icon
}: ChatHeaderProps) {
  return (
    <div className={cn(
      "p-4 border-b border-gray-200 dark:border-gray-700",
      "bg-white dark:bg-gray-900",
      className
    )}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {icon || (
            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center">
              <Icons.message className="w-6 h-6 text-white" />
            </div>
          )}
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white text-sm font-mono">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-gray-600 dark:text-gray-400 font-mono">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        
        {showActions && (
          <div className="flex items-center gap-1">
            {onSettings && (
              <button
                onClick={onSettings}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                aria-label="Settings"
              >
                <Icons.settings className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
            )}
            {onMinimize && (
              <button
                onClick={onMinimize}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                aria-label="Minimize"
              >
                <Icons.chevronDown className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
            )}
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                aria-label="Close"
              >
                <Icons.close className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}