"use client";

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

// SVG Icône de cerveau/thinking avec animation
function ThinkingBrainIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={cn("animate-pulse", className)}
      width="20" 
      height="20" 
      viewBox="0 0 24 24" 
      fill="currentColor"
    >
      <path d="M12 2C8.13 2 5 5.13 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.87-3.13-7-7-7zm0 2c2.76 0 5 2.24 5 5 0 2.76-2.24 5-5 5s-5-2.24-5-5 2.24-5 5-5z"/>
      <circle cx="9" cy="9" r="1"/>
      <circle cx="15" cy="9" r="1"/>
      <path d="M12 11.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5z"/>
    </svg>
  );
}

// SVG Dots animés (alternative)
function ThinkingDotsIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className}
      width="24" 
      height="8" 
      viewBox="0 0 24 8" 
      fill="currentColor"
    >
      <circle 
        cx="4" 
        cy="4" 
        r="2" 
        opacity="0.4"
        className="animate-pulse"
        style={{ animationDelay: '0s', animationDuration: '1s' }}
      />
      <circle 
        cx="12" 
        cy="4" 
        r="2" 
        opacity="0.6"
        className="animate-pulse"
        style={{ animationDelay: '0.3s', animationDuration: '1s' }}
      />
      <circle 
        cx="20" 
        cy="4" 
        r="2" 
        opacity="0.8"
        className="animate-pulse"
        style={{ animationDelay: '0.6s', animationDuration: '1s' }}
      />
    </svg>
  );
}

// Version avec icône plus visible
export function ThinkingIndicator({ 
  className, 
  message = "AI is thinking",
  showAvatar = true,
  variant = "brain" // "brain" | "dots" | "spinner"
}: {
  className?: string;
  message?: string;
  showAvatar?: boolean;
  variant?: "brain" | "dots" | "spinner";
}) {
  const renderIcon = () => {
    switch (variant) {
      case "brain":
        return <ThinkingBrainIcon className="text-gray-600 dark:text-gray-400" />;
      case "dots":
        return <ThinkingDotsIcon className="text-gray-600 dark:text-gray-400" />;
      case "spinner":
        return (
          <div className="w-5 h-5 border-2 border-gray-300 dark:border-gray-600 border-t-gray-600 dark:border-t-gray-300 rounded-full animate-spin"></div>
        );
      default:
        return <ThinkingBrainIcon className="text-gray-600 dark:text-gray-400" />;
    }
  };

  return (
    <div className={cn("group mb-6 flex gap-3 animate-fade-in", className)}>
      {/* Avatar IA */}
      {showAvatar && (
        <div className="flex-shrink-0 mt-1">
          <div className="w-10 h-10 rounded-xl bg-yellow-400 flex items-center justify-center p-1 shadow-sm animate-pulse">
            <Image 
              src="/ai-avatar.png" 
              alt="OpenKola AI" 
              width={32}
              height={32}
              className="object-contain rounded-lg"
              style={{ backgroundColor: 'transparent' }}
              placeholder="empty"
              unoptimized
            />
          </div>
        </div>
      )}
      
      {/* Message content */}
      <div className="flex-1 min-w-0 max-w-[75%]">
        {/* Name & status - Plus visible */}
        <div className="flex items-center gap-3 mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            OpenKola AI
          </span>
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 px-3 py-1 rounded-full border border-gray-200 dark:border-gray-800">
            {renderIcon()}
            <span className="text-xs text-gray-600 dark:text-gray-400 font-medium animate-pulse">
              {message}...
            </span>
          </div>
        </div>
        
        {/* Thinking bubble avec pulsation */}
        <div className="relative">
          <div className="bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-[20px] rounded-bl-md border-2 border-gray-200 dark:border-gray-800 px-5 py-4 shadow-lg animate-pulse">
            {/* Contenu avec icône centrale */}
            <div className="flex items-center justify-center gap-3">
              {renderIcon()}
              <div className="flex items-center gap-1">
                <div 
                  className="w-2 h-2 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
                  style={{ animationDelay: '0ms', animationDuration: '1.4s' }}
                ></div>
                <div 
                  className="w-2 h-2 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
                  style={{ animationDelay: '200ms', animationDuration: '1.4s' }}
                ></div>
                <div 
                  className="w-2 h-2 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
                  style={{ animationDelay: '400ms', animationDuration: '1.4s' }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Version simple et compacte
export function SimpleThinkingIndicator({ 
  className,
  variant = "dots"
}: { 
  className?: string;
  variant?: "brain" | "dots" | "spinner";
}) {
  return (
    <div className={cn("flex items-center gap-2 py-2", className)}>
      <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center p-0.5 animate-pulse">
        <Image 
          src="/ai-avatar.png" 
          alt="OpenKola AI" 
          width={24}
          height={24}
          className="object-contain rounded-full"
          style={{ backgroundColor: 'transparent' }}
          placeholder="empty"
          unoptimized
        />
      </div>
      
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500">
        {variant === "brain" && <ThinkingBrainIcon className="w-4 h-4" />}
        {variant === "dots" && <ThinkingDotsIcon className="w-5 h-2" />}
        {variant === "spinner" && (
          <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
        )}
        <span className="animate-pulse">thinking...</span>
      </div>
    </div>
  );
}

// Composant pour les dots simples (backward compatibility)
export function SimpleThinkingDots({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div 
        className="w-1.5 h-1.5 bg-current rounded-full animate-bounce opacity-70"
        style={{ animationDelay: '0ms', animationDuration: '1.4s' }}
      ></div>
      <div 
        className="w-1.5 h-1.5 bg-current rounded-full animate-bounce opacity-70"
        style={{ animationDelay: '200ms', animationDuration: '1.4s' }}
      ></div>
      <div 
        className="w-1.5 h-1.5 bg-current rounded-full animate-bounce opacity-70"
        style={{ animationDelay: '400ms', animationDuration: '1.4s' }}
      ></div>
    </div>
  );
}