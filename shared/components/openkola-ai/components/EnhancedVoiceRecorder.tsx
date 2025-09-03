"use client";

import React, { useState, useCallback } from 'react';
import { useReactMediaRecorder } from 'react-media-recorder';
import { cn } from '@/lib/utils';

interface EnhancedVoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob, audioBase64: string) => void;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
  disabled?: boolean;
  className?: string;
  isConnected?: boolean;
}

export function EnhancedVoiceRecorder({
  onRecordingComplete,
  onRecordingStart,
  onRecordingStop,
  disabled = false,
  className,
  isConnected = true
}: EnhancedVoiceRecorderProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  // Progressive enhancement - try advanced features, fallback to basic
  const getAudioConstraints = () => {
    try {
      // Try advanced constraints first
      return {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1
      };
    } catch (error) {
      // Fallback to minimal constraints
      console.warn('Using basic audio constraints due to browser limitations');
      return true;
    }
  };

  const audioConstraints = getAudioConstraints();

  const {
    status,
    startRecording: startRec,
    stopRecording: stopRec,
    mediaBlobUrl,
    clearBlobUrl
  } = useReactMediaRecorder({
    video: false,
    audio: audioConstraints,
    blobPropertyBag: {
      type: 'audio/webm'  // Basic WebM format
    },
    onStop: async (blobUrl, blob) => {
      if (blob) {
        setIsProcessing(true);
        try {
          // Convert to base64
          const base64 = await blobToBase64(blob);
          onRecordingComplete(blob, base64);
        } catch (error) {
          console.error('❌ Error processing audio:', error);
        } finally {
          setIsProcessing(false);
        }
      }
      onRecordingStop?.();
    }
  });

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleToggleRecording = useCallback(() => {
    if (status === 'recording') {
      stopRec();
    } else {
      clearBlobUrl();
      startRec();
      onRecordingStart?.();
    }
  }, [status, startRec, stopRec, clearBlobUrl, onRecordingStart]);

  const isRecording = status === 'recording';
  const isReady = status === 'idle' || status === 'stopped';

  return (
    <div className={cn("relative", className)}>
      <button
        onClick={handleToggleRecording}
        disabled={disabled || !isConnected || isProcessing}
        className={cn(
          "relative flex items-center justify-center px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100",
          isRecording 
            ? "bg-red-500 hover:bg-red-600 text-white" 
            : "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white"
        )}
        title={
          !isConnected 
            ? "Connection required" 
            : isRecording 
              ? "Stop recording" 
              : "Start voice recording"
        }
      >
        {/* Microphone Icon */}
        <i className={cn(
          "fas text-sm sm:text-base transition-all",
          isRecording ? "fa-stop" : "fa-microphone"
        )} />
        
        {/* Recording Indicator */}
        {isRecording && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full animate-pulse" />
        )}
        
        {/* Processing Indicator */}
        {isProcessing && (
          <div className="absolute inset-0 bg-blue-500 rounded-lg flex items-center justify-center">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </button>

      {/* Recording Status Indicator */}
      {isRecording && (
        <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
          <div className="bg-red-500 text-white text-xs px-3 py-1 rounded-full flex items-center space-x-2">
            <div className="flex space-x-1">
              {/* Audio Visualizer Bars */}
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-white rounded animate-pulse"
                  style={{
                    height: `${8 + Math.random() * 8}px`,
                    animationDelay: `${i * 0.2}s`,
                    animationDuration: '0.8s'
                  }}
                />
              ))}
            </div>
            <span className="font-medium">Enregistrement...</span>
          </div>
        </div>
      )}

      {/* Connection Status */}
      {!isConnected && (
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2">
          <span className="text-xs text-red-500 whitespace-nowrap">Déconnecté</span>
        </div>
      )}
    </div>
  );
}