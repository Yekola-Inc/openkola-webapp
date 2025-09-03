"use client";

import React, { useState, KeyboardEvent, useRef } from 'react';
import { Icons } from '@/shared/components/icons';
import { cn } from '@/lib/utils';
import { SimpleVoiceRecorder } from './SimpleVoiceRecorder';
import { BasicVoiceTest } from './BasicVoiceTest';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  onSendVoiceMessage?: (audioBlob: Blob, audioBase64: string) => void;
  isLoading?: boolean;
  isConnected?: boolean;
  placeholder?: string;
  className?: string;
  showSendButton?: boolean;
  maxLength?: number;
  multiline?: boolean;
  disabled?: boolean;
  enableAudio?: boolean;
}

export function ChatInput({
  onSendMessage,
  onSendVoiceMessage,
  isLoading = false,
  isConnected = true,
  placeholder = "Type your message...",
  className,
  showSendButton = true,
  maxLength = 1000,
  multiline = false,
  disabled = false,
  enableAudio = true
}: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [dragDistance, setDragDistance] = useState(0);
  const [shouldCancel, setShouldCancel] = useState(false);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const startPositionRef = useRef<{ x: number; y: number } | null>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (message.trim() && !isLoading && isConnected && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  // Fonction pour démarrer l'enregistrement (style WhatsApp)
  const startRecording = async (event: React.MouseEvent | React.TouchEvent) => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.error('MediaDevices API not supported');
      return;
    }

    // Feedback haptic sur mobile
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }

    // Enregistrer position de départ pour le drag
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;
    startPositionRef.current = { x: clientX, y: clientY };

    try {
      console.log('🎤 Starting audio recording...');
      
      // Contraintes audio améliorées pour une meilleure qualité et réduction de bruit
      const audioConstraints = {
        audio: {
          sampleRate: 48000,      // Taux d'échantillonnage élevé pour la qualité
          channelCount: 1,        // Mono pour la parole
          echoCancellation: true, // Suppression d'écho
          noiseSuppression: true, // Suppression de bruit au niveau du navigateur
          autoGainControl: true,  // Contrôle automatique du gain
          volume: 1.0,           // Volume maximum
          // Contraintes avancées pour les navigateurs supportés
          ...(navigator.userAgent.includes('Chrome') && {
            googEchoCancellation: true,
            googAutoGainControl: true,
            googNoiseSuppression: true,
            googHighpassFilter: true,
            googTypingNoiseDetection: true,
            googBeamforming: true,
            googArrayGeometry: true
          })
        }
      };
      
      console.log('🎤 Requesting enhanced audio stream with noise reduction...');
      const stream = await navigator.mediaDevices.getUserMedia(audioConstraints);
      
      // Tester différents formats supportés
      let mimeType = 'audio/webm;codecs=opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'audio/webm';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'audio/mp4';
          if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = ''; // Laisser le navigateur choisir
          }
        }
      }
      
      console.log('🎵 Using audio format:', mimeType);
      
      // Configurer MediaRecorder avec des paramètres de haute qualité
      const recorderOptions = {
        mimeType: mimeType,
        audioBitsPerSecond: 128000 // Débit élevé pour la clarté
      };
      
      // Fallback si les options ne sont pas supportées
      const recorder = new MediaRecorder(stream, 
        MediaRecorder.isTypeSupported(recorderOptions.mimeType) ? recorderOptions : { mimeType }
      );
      const chunks: Blob[] = [];
      
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
          console.log('📊 Audio chunk:', event.data.size, 'bytes');
        }
      };
      
      recorder.onstop = () => {
        console.log('⏹️ Recording stopped, processing', chunks.length, 'chunks');
        
        if (shouldCancel) {
          console.log('❌ Recording cancelled by user');
          stream.getTracks().forEach(track => track.stop());
          resetRecordingState();
          return;
        }
        
        const audioBlob = new Blob(chunks, { type: recorder.mimeType });
        console.log('🎵 Final audio blob:', audioBlob.size, 'bytes, type:', audioBlob.type);
        
        if (audioBlob.size === 0) {
          console.error('❌ Empty audio blob - no audio data recorded');
          stream.getTracks().forEach(track => track.stop());
          resetRecordingState();
          return;
        }
        
        // Convertir en base64
        const reader = new FileReader();
        reader.onloadend = () => {
          try {
            const dataUrl = reader.result as string;
            if (!dataUrl) {
              console.error('❌ No data URL from FileReader');
              return;
            }
            
            const base64 = dataUrl.split(',')[1];
            console.log('📤 Audio converted to base64, length:', base64?.length);
            console.log('📤 onSendVoiceMessage function exists:', !!onSendVoiceMessage);
            
            if (onSendVoiceMessage && base64) {
              console.log('📤 Calling onSendVoiceMessage...');
              onSendVoiceMessage(audioBlob, base64);
              console.log('✅ onSendVoiceMessage called successfully');
            } else {
              console.error('❌ Cannot send voice message:', {
                hasCallback: !!onSendVoiceMessage,
                hasBase64: !!base64,
                base64Length: base64?.length
              });
            }
          } catch (error) {
            console.error('❌ Error in FileReader onloadend:', error);
          }
        };
        reader.onerror = (error) => {
          console.error('❌ FileReader error:', error);
        };
        
        console.log('📖 Starting FileReader...');
        reader.readAsDataURL(audioBlob);
        
        // Nettoyer
        stream.getTracks().forEach(track => track.stop());
        resetRecordingState();
      };
      
      recorder.onerror = (event) => {
        console.error('❌ MediaRecorder error:', event);
        stream.getTracks().forEach(track => track.stop());
        resetRecordingState();
      };
      
      recorder.start(100); // Collecte des données toutes les 100ms
      setMediaRecorder(recorder);
      setIsRecording(true);
      setRecordingTime(0);
      setShouldCancel(false);
      setDragDistance(0);
      
      // Timer pour le temps d'enregistrement
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      console.log('✅ Recording started successfully');
      
    } catch (error) {
      console.error('❌ Error starting recording:', error);
      resetRecordingState();
    }
  };

  // Fonction pour gérer le drag (annulation)
  const handleDrag = (event: React.MouseEvent | React.TouchEvent) => {
    if (!isRecording || !startPositionRef.current) return;

    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const distance = startPositionRef.current.x - clientX;
    
    setDragDistance(distance);
    setShouldCancel(distance > 100); // Cancel if swiped more than 100px to the left
  };

  // Fonction pour arrêter l'enregistrement
  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      console.log('🛑 Stopping recording...');
      mediaRecorder.stop();
    }
  };

  // Reset de l'état d'enregistrement
  const resetRecordingState = () => {
    setIsRecording(false);
    setRecordingTime(0);
    setDragDistance(0);
    setShouldCancel(false);
    setMediaRecorder(null);
    startPositionRef.current = null;
    
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !multiline) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const InputComponent = multiline ? 'textarea' : 'input';

  // Interface d'enregistrement style ChatGPT - SIMPLE
  if (isRecording) {
    return (
      <div className={cn("space-y-3", className)}>
        {/* Barre d'enregistrement simple */}
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 flex items-center gap-4">
          <div className="w-3 h-3 bg-gray-600 dark:bg-gray-400 rounded-full animate-pulse"></div>
          <span className="flex-1 text-sm text-gray-600 dark:text-gray-400 font-mono">
            Enregistrement... {recordingTime}s
          </span>
          <button
            onClick={() => {
              setShouldCancel(true);
              stopRecording();
            }}
            className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            Cancel
          </button>
        </div>
        
        {/* Input désactivé avec bouton microphone actif */}
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <input
              type="text"
              disabled
              placeholder="Enregistrement en cours..."
              className="w-full px-4 py-3 text-sm border border-gray-300 dark:border-gray-600 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
            />
          </div>
          
          {/* Bouton microphone actif (style ChatGPT) */}
          <button
            className="w-12 h-12 bg-gray-600 dark:bg-gray-400 text-white dark:text-black rounded-full flex items-center justify-center animate-pulse transform scale-110"
            onMouseUp={stopRecording}
            onTouchEnd={stopRecording}
            onMouseLeave={stopRecording}
            title="Release to send"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
            </svg>
          </button>
        </div>
      </div>
    );
  }

  // Interface normale - Style ChatGPT
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex gap-2 items-end">
        {/* Zone de texte */}
        <div className="flex-1 relative">
          <InputComponent
            type={multiline ? undefined : "text"}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message OpenKola AI..."
            maxLength={maxLength}
            disabled={isLoading || !isConnected || disabled}
            className={cn(
              "w-full px-4 py-3 text-sm",
              "border border-gray-300 dark:border-gray-600 rounded-2xl",
              "bg-white dark:bg-gray-900",
              "focus:outline-none focus:ring-1 focus:ring-gray-400 dark:focus:ring-gray-500",
              "text-gray-900 dark:text-white",
              "placeholder:text-gray-500 dark:placeholder:text-gray-400",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "resize-none",
              multiline && "min-h-[44px]"
            )}
            rows={multiline ? 3 : 1}
          />
        </div>

        {/* Bouton Send ou Microphone - Style ChatGPT */}
        {message.trim() ? (
          // Bouton Send quand il y a du texte
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading || !isConnected || disabled}
            className="w-10 h-10 bg-green-500 hover:bg-green-600 text-white rounded-full flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:hover:scale-100"
            title="Envoyer le message"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white dark:border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <Icons.send className="w-4 h-4" />
            )}
          </button>
        ) : enableAudio ? (
          // Simple Voice Recorder Component - Compatible with all browsers
          <SimpleVoiceRecorder
            onRecordingComplete={(audioBlob, audioBase64) => {
              console.log('🎤 Recording completed:', { size: audioBlob.size, type: audioBlob.type });
              onSendVoiceMessage?.(audioBlob, audioBase64);
            }}
            onRecordingStart={() => {
              console.log('🎤 Recording started');
            }}
            onRecordingStop={() => {
              console.log('🎤 Recording stopped');
            }}
            disabled={disabled || isLoading}
            isConnected={isConnected}
            className="flex-shrink-0"
          />
        ) : null}
      </div>
    </div>
  );
}