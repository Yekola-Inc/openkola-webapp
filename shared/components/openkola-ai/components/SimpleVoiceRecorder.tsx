"use client";

import React, { useState, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Icons } from '@/shared/components/icons';

interface SimpleVoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob, audioBase64: string) => void;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
  disabled?: boolean;
  className?: string;
  isConnected?: boolean;
}

export function SimpleVoiceRecorder({
  onRecordingComplete,
  onRecordingStart,
  onRecordingStop,
  disabled = false,
  className,
  isConnected = true
}: SimpleVoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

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

  const getAudioConstraints = () => {
    // Start with most basic constraints and add features progressively
    try {
      // Try minimal constraints first to ensure compatibility
      console.log('🎤 Trying basic audio constraints...');
      return { audio: true };
    } catch (error) {
      console.error('❌ Even basic constraints failed:', error);
      return { audio: true };
    }
  };

  const startRecording = useCallback(async () => {
    if (isRecording) return;

    try {
      console.log('🎤 [DEBUG] Starting recording process...');
      
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('getUserMedia not supported in this browser');
      }
      
      // Get audio constraints
      const constraints = getAudioConstraints();
      console.log('🎤 [DEBUG] Using constraints:', constraints);

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      // Setup MediaRecorder with fallback formats
      let mediaRecorder: MediaRecorder;
      
      // Try different MIME types for better compatibility
      const mimeTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg',
        ''
      ];

      let selectedMimeType = '';
      for (const mimeType of mimeTypes) {
        if (MediaRecorder.isTypeSupported(mimeType)) {
          selectedMimeType = mimeType;
          break;
        }
      }

      console.log('🎤 Using MIME type:', selectedMimeType);

      mediaRecorder = new MediaRecorder(stream, {
        mimeType: selectedMimeType
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      // Setup event handlers
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        console.log('🎤 Recording stopped, processing...');
        setIsProcessing(true);

        try {
          const audioBlob = new Blob(audioChunksRef.current, { 
            type: selectedMimeType || 'audio/webm' 
          });
          
          console.log('🎤 Audio blob created:', {
            size: audioBlob.size,
            type: audioBlob.type
          });

          const base64 = await blobToBase64(audioBlob);
          onRecordingComplete(audioBlob, base64);
        } catch (error) {
          console.error('❌ Error processing audio:', error);
        } finally {
          setIsProcessing(false);
          cleanupStream();
        }

        onRecordingStop?.();
      };

      mediaRecorder.onerror = (event) => {
        console.error('❌ MediaRecorder error:', event);
        setIsRecording(false);
        setIsProcessing(false);
        cleanupStream();
      };

      // Start recording
      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      onRecordingStart?.();

      console.log('✅ Recording started successfully');

    } catch (error) {
      console.error('❌ Error starting recording:', error);
      alert('Impossible d\'accéder au microphone. Vérifiez les permissions.');
      cleanupStream();
    }
  }, [isRecording, onRecordingComplete, onRecordingStart, onRecordingStop]);

  const stopRecording = useCallback(() => {
    if (!isRecording || !mediaRecorderRef.current) return;

    console.log('🎤 Stopping recording...');
    mediaRecorderRef.current.stop();
    setIsRecording(false);
  }, [isRecording]);

  const cleanupStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
  }, []);

  const handleToggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      cleanupStream();
    };
  }, [cleanupStream]);

  return (
    <div className={cn("relative", className)}>
      <button
        onClick={handleToggleRecording}
        disabled={disabled || !isConnected || isProcessing}
        className={cn(
          "relative flex items-center justify-center w-10 h-10 rounded-full transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 shadow-lg hover:shadow-xl",
          isRecording 
            ? "bg-red-500 hover:bg-red-600 text-white animate-pulse" 
            : "bg-green-500 hover:bg-green-600 text-white"
        )}
        title={
          !isConnected 
            ? "Connection required" 
            : isRecording 
              ? "Stop recording" 
              : "Start voice recording"
        }
      >
        {/* Microphone/Stop Icon from app icons */}
        {isRecording ? (
          <Icons.stop className="w-4 h-4" />
        ) : (
          <Icons.microphone className="w-4 h-4" />
        )}
        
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