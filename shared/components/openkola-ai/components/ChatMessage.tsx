"use client";

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Message } from '../types';
import { cn } from '@/lib/utils';
import { AudioPlayer } from '@/shared/components/audio/AudioPlayer';
import { AIMessageTypewriter } from './Typewriter';
import { MarkdownRenderer } from './MarkdownRenderer';
import { InteractiveWaveform } from './InteractiveWaveform';

// Composant pour copier le contenu
function CopyButton({ content }: { content: string }) {
  const [isCopied, setIsCopied] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleCopy = async () => {
    try {
      // Nettoyer le contenu Markdown pour le presse-papier
      const cleanContent = content
        .replace(/\*\*(.*?)\*\*/g, '$1') // Enlever **bold**
        .replace(/\*(.*?)\*/g, '$1')     // Enlever *italic*
        .replace(/`(.*?)`/g, '$1')      // Enlever `code`
        .replace(/^#{1,6}\s+/gm, '')    // Enlever ## headers
        .replace(/```[\s\S]*?```/g, (match) => match.replace(/```/g, '')) // Nettoyer code blocks
        .trim();
      
      await navigator.clipboard.writeText(cleanContent);
      setIsCopied(true);
      
      // Reset après 2 secondes
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <button
      onClick={handleCopy}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "p-1.5 rounded-md transition-all duration-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm",
        "hover:bg-gray-50 dark:hover:bg-gray-700 hover:scale-105",
        isCopied 
          ? "text-black dark:text-white bg-gray-100 dark:bg-gray-700" 
          : "text-gray-600 dark:text-gray-400"
      )}
      title={isCopied ? "Copied!" : "Copy message"}
    >
      {isCopied ? (
        // Icône check
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        // Icône copy
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      )}
    </button>
  );
}

interface ChatMessageProps {
  message: Message;
  isCurrentUser?: boolean;
  showTimestamp?: boolean;
  showAvatar?: boolean;
  className?: string;
  avatarUrl?: string;
  userName?: string;
  onUpdateMessage?: (messageId: string, updates: Partial<Message>) => void;
  onTyping?: () => void;
}

export function ChatMessage({
  message,
  isCurrentUser = false,
  showTimestamp = true,
  showAvatar = true,
  className,
  avatarUrl,
  userName = 'You',
  onUpdateMessage,
  onTyping
}: ChatMessageProps) {
  const isUser = message.type === 'user';
  const isSystem = message.type === 'system';
  
  // System messages (erreurs, statuts)
  if (isSystem) {
    return (
      <div className={cn("flex justify-center mb-4", className)}>
        <div className="max-w-md mx-auto">
          <div className="bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-3 text-center">
            <div className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">
              {message.content}
            </div>
            {showTimestamp && (
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-500">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className={cn(
      "group mb-6",
      isUser ? "flex flex-row-reverse gap-3" : "flex gap-3",
      className
    )}>
      {/* Avatar - Plus grand et élégant */}
      {showAvatar && (
        <div className="flex-shrink-0 mt-1">
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center font-semibold text-sm shadow-sm transition-transform group-hover:scale-105",
            isUser 
              ? "bg-black dark:bg-white text-white dark:text-black" 
              : avatarUrl 
                ? "bg-yellow-400 p-1"
                : "bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 text-black dark:text-white border border-gray-200 dark:border-gray-700"
          )}>
            {avatarUrl ? (
              <Image 
                src={avatarUrl} 
                alt={isUser ? userName : "AI"} 
                width={32}
                height={32}
                className="object-contain rounded-lg"
                style={{ backgroundColor: 'transparent' }}
                placeholder="empty"
                unoptimized
              />
            ) : (
              <span className="text-[11px] font-bold tracking-wide">
                {isUser ? userName[0].toUpperCase() : 'AI'}
              </span>
            )}
          </div>
        </div>
      )}
      
      {/* Message Content */}
      <div className={cn(
        "flex-1 min-w-0 max-w-[75%]",
        isUser && "flex flex-col items-end"
      )}>
        {/* Name & Time - Toujours visible */}
        {showTimestamp && (
          <div className={cn(
            "flex items-center gap-3 mb-2",
            isUser && "justify-end flex-row-reverse"
          )}>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {isUser ? userName : 'OpenKola AI'}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-500 font-mono">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            
          </div>
        )}
        
        {/* Message Bubble - Amélioré */}
        <div className={cn(
          "relative group/bubble",
          isUser && "ml-auto"
        )}>
          {/* Bulle principale */}
          <div className={cn(
            "relative rounded-[20px] px-5 py-3.5 shadow-sm transition-all duration-200",
            "hover:shadow-md transform hover:scale-[1.01]",
            isUser 
              ? "bg-black dark:bg-black text-white dark:text-white rounded-br-md"
              : "bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-bl-md border border-gray-200/50 dark:border-gray-800/50"
          )}>
            
            {/* Bouton copier dans le coin pour IA */}
            {!isUser && (
              <div className="absolute top-2 right-2 opacity-0 group-hover/bubble:opacity-100 transition-opacity duration-200">
                <CopyButton content={message.content} />
              </div>
            )}
            {/* Contenu principal avec Markdown ou Waveform pour audio */}
            <div className="text-[15px] leading-[1.6] font-normal tracking-normal">
              {isUser ? (
                <MarkdownRenderer 
                  content={message.content}
                  className="whitespace-pre-wrap break-words"
                />
              ) : (
                // Pour les messages IA : affichage waveform pour audio, sinon texte normal
                (message.metadata?.hasAudio || message.metadata?.isVoiceResponse) ? (
                  <InteractiveWaveform
                    audioData={message.metadata?.audioData}
                    text={message.content}
                    messageId={message.id}
                  />
                ) : (
                  // Messages IA texte normaux
                  <AIMessageTypewriter 
                    text={message.content}
                    enabled={message.isStreaming !== false}
                    onComplete={() => {
                      if (message.isStreaming && onUpdateMessage) {
                        onUpdateMessage(message.id, { isStreaming: false });
                      }
                    }}
                    onTextChange={(text) => {
                      if (message.isStreaming && onTyping) {
                        onTyping();
                      }
                    }}
                  >
                    {({ displayedText, isComplete }) => (
                      isComplete ? (
                        <MarkdownRenderer content={displayedText} />
                      ) : (
                        <span className="whitespace-pre-wrap break-words">
                          {displayedText}
                        </span>
                      )
                    )}
                  </AIMessageTypewriter>
                )
              )}
            </div>
            
            
            {/* Audio Waveform pour messages vocaux */}
            {isUser && message.metadata?.hasAudio && (
              <div className="mt-2 pt-2">
                <div className="flex items-center gap-1">
                  {/* Forme d'onde audio statique */}
                  {[14, 8, 20, 12, 24, 16, 10, 22, 18, 12, 8, 16].map((height, i) => (
                    <div
                      key={i}
                      className="bg-gray-400 dark:bg-gray-500 rounded-full"
                      style={{
                        width: '3px',
                        height: `${height}px`
                      }}
                    />
                  ))}
                </div>
                
                {/* Warning qualité audio simplifié */}
                {message.metadata?.audioQualityWarning && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-red-500 text-sm">⚠️</span>
                    <span className="text-red-700 dark:text-red-300 text-xs">
                      Qualité audio insuffisante
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Métadonnées - Plus élégantes */}
          {!isUser && message.metadata && (message.metadata.detectedUserLanguage || message.metadata.learningLevel || message.metadata.culturalContext?.region) && (
            <div className="mt-3 flex flex-wrap gap-2 opacity-0 group-hover/bubble:opacity-100 transition-opacity duration-200">
              {message.metadata.detectedUserLanguage && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-black text-gray-600 dark:text-gray-400 rounded-full text-xs font-medium border border-gray-200 dark:border-gray-800 shadow-sm">
                  <div className="w-1.5 h-1.5 bg-gradient-to-r from-gray-400 to-gray-500 dark:from-gray-600 dark:to-gray-500 rounded-full"></div>
                  {message.metadata.detectedUserLanguage}
                </div>
              )}
              {message.metadata.learningLevel && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-black text-gray-600 dark:text-gray-400 rounded-full text-xs font-medium border border-gray-200 dark:border-gray-800 shadow-sm">
                  <div className="w-1.5 h-1.5 bg-gradient-to-r from-gray-400 to-gray-500 dark:from-gray-600 dark:to-gray-500 rounded-full"></div>
                  {message.metadata.learningLevel}
                </div>
              )}
              {message.metadata.culturalContext?.region && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-black text-gray-600 dark:text-gray-400 rounded-full text-xs font-medium border border-gray-200 dark:border-gray-800 shadow-sm">
                  <div className="w-1.5 h-1.5 bg-gradient-to-r from-gray-400 to-gray-500 dark:from-gray-600 dark:to-gray-500 rounded-full"></div>
                  {message.metadata.culturalContext.region}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Composant pour afficher les messages audio avec waveform et lecture automatique
function AudioMessageContent({ 
  message, 
  onTextReveal 
}: { 
  message: Message; 
  onTextReveal?: () => void;
}) {
  const [isTextVisible, setIsTextVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const messageId = `audio-msg-${message.id}`;

  // Lecture automatique quand le composant se monte
  useEffect(() => {
    if (message.metadata?.audioData && audioRef.current) {
      // Jouer automatiquement après un court délai
      const timer = setTimeout(() => {
        playAudio();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [message.metadata?.audioData]);

  const playAudio = async () => {
    if (!message.metadata?.audioData || !audioRef.current) return;

    try {
      // Conversion base64 vers blob si nécessaire
      let audioSrc = message.metadata.audioData;
      
      if (typeof audioSrc === 'string' && audioSrc.startsWith('data:audio/')) {
        // Déjà un data URL
      } else if (typeof audioSrc === 'string') {
        // Base64 brut, créer le data URL
        audioSrc = `data:audio/wav;base64,${audioSrc}`;
      }

      audioRef.current.src = audioSrc;
      setIsPlaying(true);
      await audioRef.current.play();
    } catch (error) {
      console.error('Erreur lecture audio:', error);
      setIsPlaying(false);
    }
  };

  const toggleTextVisibility = () => {
    setIsTextVisible(!isTextVisible);
    if (onTextReveal && !isTextVisible) {
      onTextReveal();
    }
  };

  return (
    <div className="space-y-3">
      {/* En-tête avec icône audio */}
      <div className="flex items-center space-x-3 mb-2">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
            </svg>
          </div>
          <span className="text-sm font-medium text-green-700 dark:text-green-300">
            Réponse audio
          </span>
        </div>
      </div>

      {/* Waveform interactive */}
      <div 
        className="waveform-container relative cursor-pointer bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 hover:from-green-100 hover:to-blue-100 dark:hover:from-green-900/30 dark:hover:to-blue-900/30 rounded-lg p-4 transition-all duration-200 border border-green-200/50 dark:border-green-700/50"
        onClick={playAudio}
        title="Click to listen"
      >
        {/* Waveform SVG statique avec animation pendant la lecture */}
        <div className="flex items-center justify-center space-x-1">
          <WaveformSVG isPlaying={isPlaying} />
        </div>
        
        {/* Bouton play superposé */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200",
            isPlaying 
              ? "bg-green-600/80 scale-110" 
              : "bg-green-500/70 hover:bg-green-600/80 hover:scale-105"
          )}>
            {isPlaying ? (
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
              </svg>
            ) : (
              <svg className="w-5 h-5 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Bouton pour révéler/cacher le texte */}
      <div className="text-center">
        <button 
          onClick={toggleTextVisibility}
          className="inline-flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs px-3 py-1.5 rounded-full transition-colors"
        >
          <span>{isTextVisible ? 'Masquer le texte' : 'Voir le texte'}</span>
          <svg 
            className={cn(
              "w-3 h-3 transition-transform duration-200", 
              isTextVisible && "rotate-180"
            )} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Contenu texte révélable */}
      {isTextVisible && (
        <div className="mt-3 p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
          <MarkdownRenderer 
            content={message.content} 
            className="text-gray-800 dark:text-gray-200 text-sm leading-relaxed"
          />
        </div>
      )}

      {/* Audio element caché */}
      <audio 
        ref={audioRef}
        onEnded={() => setIsPlaying(false)}
        onError={() => setIsPlaying(false)}
        className="hidden"
      />
    </div>
  );
}

// Composant Waveform SVG animé
function WaveformSVG({ isPlaying }: { isPlaying: boolean }) {
  return (
    <svg width="200" height="40" viewBox="0 0 200 40" className="waveform-svg">
      {/* Barres de waveform */}
      {[5, 12, 19, 26, 33, 40, 47, 54, 61, 68, 75, 82, 89, 96, 103, 110, 117, 124, 131, 138, 145, 152, 159, 166, 173, 180].map((x, index) => {
        const heights = [10, 16, 4, 20, 12, 8, 18, 6, 14, 2, 22, 8, 24, 12, 18, 10, 16, 14, 6, 20, 8, 12, 16, 10, 14, 18];
        const height = heights[index] || 10;
        const delay = index * 50; // ms
        
        return (
          <rect
            key={x}
            x={x}
            y={20 - height/2}
            width="3"
            height={height}
            fill="#10b981"
            className={cn(
              "transition-all duration-150 ease-in-out",
              isPlaying && "animate-pulse"
            )}
            style={{
              animationDelay: `${delay}ms`,
              transformOrigin: 'center',
              ...(isPlaying && {
                animation: `waveform-pulse 1s ease-in-out infinite ${delay}ms`
              })
            }}
          />
        );
      })}
    </svg>
  );
}