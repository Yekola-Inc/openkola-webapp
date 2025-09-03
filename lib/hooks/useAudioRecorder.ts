"use client";

import { useState, useRef, useCallback } from 'react';

interface AudioRecorderOptions {
  onRecordingComplete?: (audioBlob: Blob, audioBase64: string) => void;
  onError?: (error: string) => void;
  maxRecordingTime?: number; // en millisecondes
  audioFormat?: {
    mimeType: string;
    sampleRate: number;
    channels: number;
  };
}

interface AudioRecorderState {
  isRecording: boolean;
  isPaused: boolean;
  recordingTime: number;
  audioLevel: number;
}

export function useAudioRecorder({
  onRecordingComplete,
  onError,
  maxRecordingTime = 60000, // 60 secondes par défaut
  audioFormat = {
    mimeType: 'audio/webm;codecs=opus',
    sampleRate: 44100,
    channels: 1
  }
}: AudioRecorderOptions = {}) {
  const [state, setState] = useState<AudioRecorderState>({
    isRecording: false,
    isPaused: false,
    recordingTime: 0,
    audioLevel: 0
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const levelTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Démarrer l'enregistrement
  const startRecording = useCallback(async () => {
    try {
      console.log('🎙️ Starting audio recording...');

      // Demander l'accès au microphone
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: audioFormat.sampleRate,
          channelCount: audioFormat.channels,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      streamRef.current = stream;

      // Créer l'analyseur de niveau audio
      const audioContext = new AudioContext();
      const analyzer = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      
      analyzer.fftSize = 256;
      source.connect(analyzer);
      
      audioContextRef.current = audioContext;
      analyzerRef.current = analyzer;

      // Créer MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: audioFormat.mimeType
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      // Événements MediaRecorder
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        console.log('🛑 Recording stopped');
        
        const audioBlob = new Blob(audioChunksRef.current, { 
          type: audioFormat.mimeType 
        });

        // Convertir en base64 pour l'API
        const reader = new FileReader();
        reader.onload = () => {
          const audioBase64 = reader.result as string;
          onRecordingComplete?.(audioBlob, audioBase64);
        };
        reader.readAsDataURL(audioBlob);

        // Nettoyage
        stopAudioLevelMonitoring();
        cleanupResources();
      };

      // Démarrer l'enregistrement
      mediaRecorder.start(100); // Chunk de 100ms

      // Démarrer le monitoring du niveau audio
      startAudioLevelMonitoring();

      // Démarrer le timer
      startRecordingTimer();

      setState(prev => ({
        ...prev,
        isRecording: true,
        isPaused: false,
        recordingTime: 0
      }));

      console.log('✅ Recording started successfully');

    } catch (error) {
      console.error('❌ Failed to start recording:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to access microphone';
      onError?.(errorMessage);
      cleanupResources();
    }
  }, [audioFormat, onRecordingComplete, onError]);

  // Arrêter l'enregistrement
  const stopRecording = useCallback(() => {
    console.log('🛑 Stopping audio recording...');

    if (mediaRecorderRef.current && state.isRecording) {
      mediaRecorderRef.current.stop();
    }

    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    setState(prev => ({
      ...prev,
      isRecording: false,
      isPaused: false
    }));
  }, [state.isRecording]);

  // Pause/Resume
  const togglePause = useCallback(() => {
    if (!mediaRecorderRef.current || !state.isRecording) return;

    if (state.isPaused) {
      mediaRecorderRef.current.resume();
      startRecordingTimer();
      setState(prev => ({ ...prev, isPaused: false }));
      console.log('▶️ Recording resumed');
    } else {
      mediaRecorderRef.current.pause();
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      setState(prev => ({ ...prev, isPaused: true }));
      console.log('⏸️ Recording paused');
    }
  }, [state.isRecording, state.isPaused]);

  // Timer d'enregistrement
  const startRecordingTimer = useCallback(() => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
    }

    recordingTimerRef.current = setInterval(() => {
      setState(prev => {
        const newTime = prev.recordingTime + 100;
        
        // Arrêt automatique si temps max atteint
        if (newTime >= maxRecordingTime) {
          setTimeout(() => stopRecording(), 0);
          return prev;
        }
        
        return { ...prev, recordingTime: newTime };
      });
    }, 100);
  }, [maxRecordingTime, stopRecording]);

  // Monitoring du niveau audio
  const startAudioLevelMonitoring = useCallback(() => {
    if (!analyzerRef.current) return;

    const dataArray = new Uint8Array(analyzerRef.current.frequencyBinCount);
    
    const updateLevel = () => {
      if (!analyzerRef.current || !state.isRecording) return;
      
      analyzerRef.current.getByteFrequencyData(dataArray);
      
      // Calculer le niveau moyen
      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      const normalizedLevel = Math.min(average / 128, 1); // Normaliser 0-1
      
      setState(prev => ({ ...prev, audioLevel: normalizedLevel }));
    };

    levelTimerRef.current = setInterval(updateLevel, 50); // 20 FPS
  }, [state.isRecording]);

  const stopAudioLevelMonitoring = useCallback(() => {
    if (levelTimerRef.current) {
      clearInterval(levelTimerRef.current);
      levelTimerRef.current = null;
    }
    setState(prev => ({ ...prev, audioLevel: 0 }));
  }, []);

  // Nettoyage des ressources
  const cleanupResources = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    if (levelTimerRef.current) {
      clearInterval(levelTimerRef.current);
      levelTimerRef.current = null;
    }

    analyzerRef.current = null;
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
  }, []);

  // Vérifier le support du navigateur
  const isSupported = useCallback(() => {
    return !!(
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function' &&
      window.MediaRecorder &&
      MediaRecorder.isTypeSupported(audioFormat.mimeType)
    );
  }, [audioFormat.mimeType]);

  // Formatage du temps d'enregistrement
  const formatRecordingTime = useCallback((timeMs: number) => {
    const seconds = Math.floor(timeMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  return {
    // État
    ...state,
    isSupported: isSupported(),
    formattedTime: formatRecordingTime(state.recordingTime),
    remainingTime: maxRecordingTime - state.recordingTime,
    
    // Actions
    startRecording,
    stopRecording,
    togglePause,
    
    // Utils
    cleanup: cleanupResources
  };
}