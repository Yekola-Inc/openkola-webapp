"use client";

import React, { useState, useRef } from 'react';

interface BasicVoiceTestProps {
  onRecordingComplete: (audioBlob: Blob, audioBase64: string) => void;
}

export function BasicVoiceTest({ onRecordingComplete }: BasicVoiceTestProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    console.log('🎤 [BASIC TEST] Starting basic recording...');
    setError('');

    try {
      // Ultra simple - just ask for audio
      console.log('🎤 [BASIC TEST] Requesting microphone...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('✅ [BASIC TEST] Got microphone access');

      // Create MediaRecorder with default settings
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        console.log('🎤 [BASIC TEST] Data available:', event.data.size);
        chunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        console.log('🎤 [BASIC TEST] Recording stopped, creating blob...');
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        console.log('✅ [BASIC TEST] Blob created:', audioBlob.size, 'bytes');

        // Convert to base64
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          console.log('✅ [BASIC TEST] Base64 created:', base64.length, 'characters');
          onRecordingComplete(audioBlob, base64);
        };
        reader.readAsDataURL(audioBlob);

        // Stop stream
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      console.log('✅ [BASIC TEST] Recording started');

    } catch (err: any) {
      console.error('❌ [BASIC TEST] Error:', err);
      setError(err.message || 'Unknown error');
    }
  };

  const stopRecording = () => {
    console.log('🎤 [BASIC TEST] Stopping recording...');
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg">
      <h3 className="font-bold mb-2">🧪 Basic Audio Test</h3>
      
      {error && (
        <div className="bg-red-100 text-red-700 p-2 rounded mb-2 text-sm">
          Error: {error}
        </div>
      )}

      <div className="space-x-2">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={!navigator.mediaDevices}
          className={`px-4 py-2 rounded text-white font-medium ${
            isRecording 
              ? 'bg-red-500 hover:bg-red-600' 
              : 'bg-green-500 hover:bg-green-600'
          } disabled:bg-gray-400`}
        >
          {isRecording ? 'Stop Recording' : 'Start Recording'}
        </button>

        {isRecording && (
          <span className="text-red-500 font-medium animate-pulse">
            🔴 Recording...
          </span>
        )}
      </div>

      <div className="mt-2 text-xs text-gray-500">
        MediaDevices supported: {navigator.mediaDevices ? '✅' : '❌'}
        <br />
        getUserMedia supported: {(typeof navigator?.mediaDevices?.getUserMedia === 'function') ? '✅' : '❌'}
      </div>
    </div>
  );
}