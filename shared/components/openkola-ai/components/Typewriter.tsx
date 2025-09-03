"use client";

import React from 'react';
import { useTypewriter } from '../hooks/useTypewriter';
import { cn } from '@/lib/utils';

interface TypewriterProps {
  text: string;
  speed?: number;
  startDelay?: number;
  onComplete?: () => void;
  onTextChange?: (text: string) => void;
  enabled?: boolean;
  className?: string;
  showCursor?: boolean;
  cursorChar?: string;
  children?: (props: {
    displayedText: string;
    isTyping: boolean;
    isComplete: boolean;
    skipToEnd: () => void;
  }) => React.ReactNode;
}

export function Typewriter({
  text,
  speed = 25,
  startDelay = 100,
  onComplete,
  onTextChange,
  enabled = true,
  className,
  showCursor = true,
  cursorChar = '▌',
  children
}: TypewriterProps) {
  const { displayedText, isTyping, isComplete, skipToEnd } = useTypewriter({
    text,
    speed,
    startDelay,
    onComplete,
    onTextChange,
    enabled
  });

  // Si un render prop est fourni, l'utiliser
  if (children) {
    return <>{children({ displayedText, isTyping, isComplete, skipToEnd })}</>;
  }

  return (
    <span 
      className={cn("relative", className)}
      onClick={isTyping ? skipToEnd : undefined}
      style={{ cursor: isTyping ? 'pointer' : 'inherit' }}
      title={isTyping ? "Click to skip animation" : undefined}
    >
      <span className="whitespace-pre-wrap break-words">
        {displayedText}
      </span>
      
      {/* Curseur clignotant pendant la frappe */}
      {showCursor && isTyping && (
        <span className={cn(
          "inline-block ml-0.5 opacity-100 animate-pulse",
          "text-current"
        )}>
          {cursorChar}
        </span>
      )}
    </span>
  );
}

// Composant spécialisé pour les messages IA
export function AIMessageTypewriter({
  text,
  className,
  onComplete,
  onTextChange,
  enabled = true,
  children
}: {
  text: string;
  className?: string;
  onComplete?: () => void;
  onTextChange?: (text: string) => void;
  enabled?: boolean;
  children?: (props: {
    displayedText: string;
    isTyping: boolean;
    isComplete: boolean;
    skipToEnd: () => void;
  }) => React.ReactNode;
}) {
  return (
    <Typewriter
      text={text}
      speed={20}
      startDelay={200}
      onComplete={onComplete}
      onTextChange={onTextChange}
      enabled={enabled}
      showCursor={true}
      cursorChar="▌"
      className={className}
    >
      {children}
    </Typewriter>
  );
}