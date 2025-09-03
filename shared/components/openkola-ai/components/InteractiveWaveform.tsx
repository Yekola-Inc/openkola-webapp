"use client";

import React, { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Icons } from '@/shared/components/icons';

interface InteractiveWaveformProps {
  audioData?: string;
  text: string;
  messageId: string;
  className?: string;
}

export function InteractiveWaveform({
  audioData,
  text,
  messageId,
  className
}: InteractiveWaveformProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShowingText, setIsShowingText] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Convert base64 to audio blob
  const base64ToBlob = useCallback((base64Data: string, contentType: string = 'audio/webm') => {
    try {
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      return new Blob([byteArray], { type: contentType });
    } catch (error) {
      console.error('❌ Error converting base64 to blob:', error);
      return null;
    }
  }, []);

  // Play audio using Web Speech API as fallback
  const speakText = useCallback((textToSpeak: string) => {
    if (!('speechSynthesis' in window)) {
      setError('Synthèse vocale non supportée');
      return;
    }

    // Stop any ongoing speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'fr-FR';
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 0.8;

    // Try to find a French voice
    const voices = speechSynthesis.getVoices();
    const frenchVoice = voices.find(voice => 
      voice.lang.startsWith('fr') || 
      voice.name.toLowerCase().includes('french')
    );

    if (frenchVoice) {
      utterance.voice = frenchVoice;
    }

    utterance.onstart = () => {
      console.log('🗣️ TTS started');
      setIsPlaying(true);
    };

    utterance.onend = () => {
      console.log('✅ TTS finished');
      setIsPlaying(false);
    };

    utterance.onerror = (event) => {
      console.error('❌ TTS error:', event.error);
      setError('Erreur de synthèse vocale');
      setIsPlaying(false);
    };

    speechSynthesis.speak(utterance);
  }, []);

  // Play waveform audio
  const playAudio = useCallback(async () => {
    if (isPlaying) {
      // Stop current playback
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    setError(null);
    console.log('🎵 Playing waveform audio for message:', messageId);

    // Try to play audio data first
    if (audioData) {
      try {
        const audioBlob = base64ToBlob(audioData, 'audio/webm');
        if (audioBlob) {
          const audioUrl = URL.createObjectURL(audioBlob);
          
          if (audioRef.current) {
            audioRef.current.pause();
          }

          const audio = new Audio(audioUrl);
          audioRef.current = audio;

          audio.onloadstart = () => {
            console.log('🎵 Audio loading...');
            setIsPlaying(true);
          };

          audio.onplay = () => {
            console.log('🎵 Audio started playing');
          };

          audio.onended = () => {
            console.log('✅ Audio playback finished');
            setIsPlaying(false);
            URL.revokeObjectURL(audioUrl);
          };

          audio.onerror = (error) => {
            console.error('❌ Audio playback error:', error);
            setError('Erreur de lecture audio');
            setIsPlaying(false);
            URL.revokeObjectURL(audioUrl);
            
            // Fallback to text-to-speech
            console.log('🗣️ Falling back to TTS');
            speakText(text);
          };

          await audio.play();
          return;
        }
      } catch (error) {
        console.error('❌ Error playing audio blob:', error);
      }
    }

    // Fallback to text-to-speech
    console.log('🗣️ Using TTS fallback');
    speakText(text);
  }, [isPlaying, audioData, messageId, base64ToBlob, speakText, text]);

  // Animated waveform bars
  const waveformBars = [14, 8, 20, 12, 24, 16, 10, 22, 18, 12, 8, 16];

  return (
    <div className={cn("space-y-3", className)}>
      {/* Waveform Audio Interactive */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 shadow-sm">
        <div className="flex items-center space-x-2 mb-3">
          <Icons.volume className="w-5 h-5 text-green-600 dark:text-green-400" />
          <span className="text-sm font-medium text-green-700 dark:text-green-300">Réponse audio</span>
          {error && (
            <span className="text-xs text-red-500">({error})</span>
          )}
        </div>
        
        {/* Interactive Waveform SVG */}
        <div 
          className={cn(
            "waveform-container cursor-pointer rounded-lg p-2 transition-all duration-300 flex items-center justify-center",
            isPlaying 
              ? "bg-green-100 dark:bg-green-800/30 shadow-lg" 
              : "bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700"
          )}
          onClick={playAudio}
          title={isPlaying ? "Click to stop" : "Click to listen"}
        >
          <div className="relative flex items-center space-x-1">
            {/* Waveform Bars */}
            <div className="flex items-center space-x-1">
              {waveformBars.map((height, i) => (
                <div
                  key={i}
                  className={cn(
                    "rounded-full transition-all duration-300",
                    isPlaying 
                      ? "bg-green-500 dark:bg-green-400 animate-pulse" 
                      : "bg-gray-400 dark:bg-gray-500"
                  )}
                  style={{
                    width: '3px',
                    height: `${height}px`,
                    animationDelay: isPlaying ? `${i * 0.1}s` : '0s'
                  }}
                />
              ))}
            </div>

            {/* Play/Pause Button Overlay */}
            <div className="ml-4 flex-shrink-0">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl",
                isPlaying 
                  ? "bg-red-500 hover:bg-red-600 shadow-lg scale-110" 
                  : "bg-green-500 hover:bg-green-600"
              )}>
                {isPlaying ? (
                  <Icons.pause className="w-4 h-4 text-white" />
                ) : (
                  <Icons.play className="w-4 h-4 text-white ml-0.5" />
                )}
              </div>
            </div>
          </div>

          {/* Playing indicator */}
          {isPlaying && (
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-ping" />
          )}
        </div>
        
        {/* Text reveal dropdown */}
        <div className="text-center mt-3">
          <button 
            className="text-dropdown-btn bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-xs px-3 py-1 rounded-full transition-colors flex items-center space-x-1 mx-auto shadow-sm hover:shadow-md"
            onClick={() => setIsShowingText(!isShowingText)}
          >
            <span>Voir le texte</span>
            <Icons.chevronDown 
              className={cn(
                "w-3 h-3 transition-transform duration-200",
                isShowingText && "rotate-180"
              )} 
            />
          </button>
        </div>
        
        {/* Hidden text content */}
        {isShowingText && (
          <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="text-gray-800 dark:text-gray-200 text-sm whitespace-pre-wrap break-words">
              {text}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}