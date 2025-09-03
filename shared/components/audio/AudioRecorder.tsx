"use client";

import { useState } from 'react';
import { useAudioRecorder } from '@/lib/hooks/useAudioRecorder';
import { cn } from '@/lib/utils';

interface AudioRecorderProps {
  onAudioReady?: (audioBlob: Blob, audioBase64: string) => void;
  onError?: (error: string) => void;
  className?: string;
  disabled?: boolean;
  maxRecordingTime?: number;
}

export function AudioRecorder({
  onAudioReady,
  onError,
  className,
  disabled = false,
  maxRecordingTime = 60000
}: AudioRecorderProps) {
  const [lastRecordedAudio, setLastRecordedAudio] = useState<string | null>(null);

  const {
    isRecording,
    isPaused,
    isSupported,
    recordingTime,
    audioLevel,
    formattedTime,
    remainingTime,
    startRecording,
    stopRecording,
    togglePause
  } = useAudioRecorder({
    maxRecordingTime,
    onRecordingComplete: (audioBlob, audioBase64) => {
      console.log('🎵 Audio recording completed:', {
        size: audioBlob.size,
        type: audioBlob.type,
        duration: recordingTime
      });
      
      // Créer une URL pour prévisualisation
      const audioURL = URL.createObjectURL(audioBlob);
      setLastRecordedAudio(audioURL);
      
      // Callback vers le parent
      onAudioReady?.(audioBlob, audioBase64);
    },
    onError: (error) => {
      console.error('❌ Audio recording error:', error);
      onError?.(error);
    }
  });

  if (!isSupported) {
    return (
      <div className={cn("flex items-center gap-2 p-2 bg-gray-100 dark:bg-gray-800 rounded-md", className)}>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          Audio recording not supported in this browser
        </span>
      </div>
    );
  }

  const handleStartStop = () => {
    if (isRecording) {
      stopRecording();
    } else {
      setLastRecordedAudio(null); // Clear previous recording
      startRecording();
    }
  };

  // Calculer l'intensité visuelle du niveau audio
  const audioLevelPercent = Math.round(audioLevel * 100);
  const levelBarWidth = `${audioLevelPercent}%`;

  return (
    <div className={cn("flex items-center gap-3 p-3 bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-lg", className)}>
      {/* Bouton principal Record/Stop */}
      <button
        onClick={handleStartStop}
        disabled={disabled}
        className={cn(
          "relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2",
          isRecording 
            ? "bg-red-500 hover:bg-red-600 focus:ring-red-500 animate-pulse" 
            : "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 focus:ring-gray-400",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        {isRecording ? (
          // Stop icon
          <div className="w-4 h-4 bg-white rounded-sm" />
        ) : (
          // Microphone icon
          <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}
      </button>

      {/* Informations d'enregistrement */}
      <div className="flex-1 min-w-0">
        {isRecording ? (
          <div className="space-y-2">
            {/* Timer et état */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-black dark:text-white">
                {isPaused ? '⏸️ Paused' : '🔴 Recording'}
              </span>
              <span className="text-sm font-mono text-gray-600 dark:text-gray-400">
                {formattedTime}
              </span>
            </div>
            
            {/* Barre de niveau audio */}
            <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-green-500 transition-all duration-75 ease-out rounded-full"
                style={{ width: levelBarWidth }}
              />
            </div>
            
            {/* Temps restant */}
            {remainingTime < 10000 && (
              <div className="text-xs text-orange-600 dark:text-orange-400">
                {Math.ceil(remainingTime / 1000)}s remaining
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Click to start recording
            </span>
            {lastRecordedAudio && (
              <div className="text-xs text-green-600 dark:text-green-400">
                ✅ Audio recorded successfully
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bouton Pause/Resume (visible seulement en enregistrement) */}
      {isRecording && (
        <button
          onClick={togglePause}
          className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center justify-center transition-colors"
        >
          {isPaused ? (
            // Play icon
            <svg className="w-4 h-4 text-gray-600 dark:text-gray-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z"/>
            </svg>
          ) : (
            // Pause icon  
            <svg className="w-4 h-4 text-gray-600 dark:text-gray-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
            </svg>
          )}
        </button>
      )}

      {/* Prévisualisation audio (après enregistrement) */}
      {lastRecordedAudio && !isRecording && (
        <audio 
          controls 
          src={lastRecordedAudio}
          className="h-8"
          style={{ width: '120px' }}
        />
      )}
    </div>
  );
}