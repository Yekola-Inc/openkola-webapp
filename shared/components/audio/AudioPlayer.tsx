"use client";

import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface AudioPlayerProps {
  audioData: string; // Base64 audio data
  className?: string;
  autoPlay?: boolean;
  showControls?: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onError?: (error: string) => void;
}

export function AudioPlayer({
  audioData,
  className,
  autoPlay = false,
  showControls = true,
  onPlay,
  onPause,
  onEnded,
  onError
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialiser l'audio
  useEffect(() => {
    if (!audioData) return;

    setIsLoading(true);
    setError(null);

    const audio = new Audio();
    audioRef.current = audio;

    // Événements audio
    audio.addEventListener('loadedmetadata', () => {
      setDuration(audio.duration);
      setIsLoading(false);
    });

    audio.addEventListener('canplay', () => {
      if (autoPlay) {
        playAudio();
      }
    });

    audio.addEventListener('timeupdate', () => {
      setCurrentTime(audio.currentTime);
    });

    audio.addEventListener('play', () => {
      setIsPlaying(true);
      onPlay?.();
    });

    audio.addEventListener('pause', () => {
      setIsPlaying(false);
      onPause?.();
    });

    audio.addEventListener('ended', () => {
      setIsPlaying(false);
      setCurrentTime(0);
      onEnded?.();
    });

    audio.addEventListener('error', (e) => {
      const errorMessage = 'Failed to load audio';
      setError(errorMessage);
      setIsLoading(false);
      onError?.(errorMessage);
    });

    // Charger l'audio
    try {
      audio.src = audioData;
      audio.load();
    } catch (err) {
      const errorMessage = 'Invalid audio data';
      setError(errorMessage);
      setIsLoading(false);
      onError?.(errorMessage);
    }

    // Nettoyage
    return () => {
      if (audio) {
        audio.pause();
        audio.src = '';
        audio.removeEventListener('loadedmetadata', () => {});
        audio.removeEventListener('canplay', () => {});
        audio.removeEventListener('timeupdate', () => {});
        audio.removeEventListener('play', () => {});
        audio.removeEventListener('pause', () => {});
        audio.removeEventListener('ended', () => {});
        audio.removeEventListener('error', () => {});
      }
    };
  }, [audioData, autoPlay, onPlay, onPause, onEnded, onError]);

  const playAudio = async () => {
    if (!audioRef.current) return;
    
    try {
      await audioRef.current.play();
    } catch (err) {
      console.error('Failed to play audio:', err);
      setError('Failed to play audio');
    }
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  };

  const seekTo = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || duration === 0) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * duration;
    seekTo(newTime);
  };

  // Formatage du temps
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (error) {
    return (
      <div className={cn("flex items-center gap-2 p-2 bg-red-50 dark:bg-red-900/20 rounded-md", className)}>
        <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
        <span className="text-sm text-red-600 dark:text-red-400">{error}</span>
      </div>
    );
  }

  if (!showControls) {
    // Version simple - juste un bouton play
    return (
      <button
        onClick={togglePlayPause}
        disabled={isLoading}
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
          isPlaying 
            ? "bg-red-100 hover:bg-red-200 text-red-600" 
            : "bg-green-100 hover:bg-green-200 text-green-600",
          isLoading && "opacity-50 cursor-not-allowed",
          className
        )}
        title={isPlaying ? "Pause" : "Play"}
      >
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
        ) : isPlaying ? (
          // Pause icon
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
          </svg>
        ) : (
          // Play icon
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z"/>
          </svg>
        )}
      </button>
    );
  }

  // Version complète avec contrôles
  return (
    <div className={cn("flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800", className)}>
      {/* Bouton Play/Pause */}
      <button
        onClick={togglePlayPause}
        disabled={isLoading}
        className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
          isPlaying 
            ? "bg-red-500 hover:bg-red-600 text-white" 
            : "bg-green-500 hover:bg-green-600 text-white",
          isLoading && "opacity-50 cursor-not-allowed"
        )}
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : isPlaying ? (
          // Pause icon
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
          </svg>
        ) : (
          // Play icon
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z"/>
          </svg>
        )}
      </button>

      {/* Barre de progression */}
      <div className="flex-1 space-y-1">
        <div 
          className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full cursor-pointer"
          onClick={handleProgressClick}
        >
          <div 
            className="h-full bg-blue-500 rounded-full transition-all duration-100"
            style={{ width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%' }}
          />
        </div>
        
        {/* Times */}
        <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 font-mono">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Icône audio */}
      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 17H5a2 2 0 01-2-2V9a2 2 0 012-2h4l5-5v16l-5-5z" />
      </svg>
    </div>
  );
}