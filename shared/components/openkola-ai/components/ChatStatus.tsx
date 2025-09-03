"use client";

import React from 'react';
import { Icons } from '@/shared/components/icons';
import { cn } from '@/lib/utils';
import { ConnectionStatus } from '../types';
import { ThinkingIndicator, SimpleThinkingIndicator } from './ThinkingIndicator';

interface ChatStatusProps {
  status: ConnectionStatus;
  className?: string;
  showDetails?: boolean;
  onRetry?: () => void;
}

export function ChatStatus({
  status,
  className,
  showDetails = true,
  onRetry
}: ChatStatusProps) {
  const { isConnected, isConnecting, error } = status;

  if (isConnecting) {
    return (
      <div className={cn(
        "flex items-center justify-center py-3 text-xs text-gray-500 dark:text-gray-400",
        className
      )}>
        <div className="flex items-center gap-2 font-mono">
          <div className="w-4 h-4 border-2 border-gray-300 dark:border-gray-600 border-t-black dark:border-t-white rounded-full animate-spin" />
          <span>Connecting to OpenKola AI...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex items-center justify-center py-3 text-xs",
      className
    )}>
      <div className="flex items-center gap-2 font-mono">
        {isConnected ? (
          <>
            <span className="inline-block w-2 h-2 bg-black dark:bg-white rounded-full animate-pulse" />
            <span className="text-black dark:text-white">
              Online
            </span>
            {showDetails && (
              <span className="text-gray-500 dark:text-gray-400">
                • AI responses may vary
              </span>
            )}
          </>
        ) : (
          <>
            <span className="inline-block w-2 h-2 bg-gray-500 dark:bg-gray-500 rounded-full" />
            <span className="text-gray-600 dark:text-gray-400">
              Offline
            </span>
            {showDetails && (
              <span className="text-gray-500 dark:text-gray-400">
                • Limited functionality
              </span>
            )}
            {error && showDetails && (
              <span className="text-gray-500 dark:text-gray-400 ml-2">
                ({error})
              </span>
            )}
            {onRetry && (
              <button
                onClick={onRetry}
                className="ml-2 px-2 py-1 text-xs bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded transition-colors"
              >
                Retry
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// Typing indicator component - Plus visible avec icônes
export function TypingIndicator({ 
  className,
  variant = "brain" // brain | dots | spinner
}: { 
  className?: string;
  variant?: "brain" | "dots" | "spinner";
}) {
  return (
    <ThinkingIndicator 
      className={className}
      message="thinking"
      showAvatar={true}
      variant={variant}
    />
  );
}