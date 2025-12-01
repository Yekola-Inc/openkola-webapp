'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useChatStore } from '@/lib/openkola-ai/store';
import { useWs } from '@/lib/openkola-ai/wsClient';
import { Send, Mic, Square, MicOff } from 'lucide-react';

// Web Speech API types
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

export default function Composer() {
  const activeId = useChatStore(s => s.activeId);
  const conv = useChatStore(s => s.getActive());
  const addUserMessage = useChatStore(s => s.addUserMessage);
  const updateConversation = useChatStore(s => s.updateConversation);
  const { sendUserMessage, setCourseContext } = useWs(activeId);
  const [value, setValue] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastCourseIdRef = useRef<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Check for speech recognition support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
      setSpeechSupported(!!SpeechRecognitionAPI);
    }
  }, []);

  // Send course context only when courseId actually changes
  useEffect(() => {
    const currentCourseId = conv?.courseContext?.courseId || null;

    // Only send if course actually changed
    if (activeId && currentCourseId && currentCourseId !== lastCourseIdRef.current) {
      lastCourseIdRef.current = currentCourseId;
      setCourseContext(conv!.courseContext!);
    } else if (!currentCourseId) {
      lastCourseIdRef.current = null;
    }
  }, [activeId, conv?.courseContext?.courseId, setCourseContext]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [value]);

  const onSend = () => {
    if (!value.trim() || !activeId) return;

    // Use first message as title
    if (conv && conv.messages.length === 0) {
      const title = value.trim().length > 50
        ? value.trim().substring(0, 47) + '...'
        : value.trim();
      updateConversation(activeId, { title });
    }

    addUserMessage(activeId, value.trim());
    sendUserMessage(value.trim(), '');
    setValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  // Start speech recognition
  const startRecording = useCallback(() => {
    if (!speechSupported) return;

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();

    // Configure for language learning - continuous mode for longer phrases
    recognition.continuous = true;
    recognition.interimResults = true;

    // Use the course language if available, otherwise default to English
    // Note: Tshiluba and Yoruba may not be fully supported by Web Speech API,
    // but we try the closest available language codes
    const targetLanguage = conv?.courseContext?.targetLanguage?.toLowerCase();
    if (targetLanguage?.includes('lingala')) {
      recognition.lang = 'ln-CD'; // Lingala (Congo)
    } else if (targetLanguage?.includes('swahili')) {
      recognition.lang = 'sw-KE'; // Swahili (Kenya)
    } else if (targetLanguage?.includes('tshiluba') || targetLanguage?.includes('luba')) {
      recognition.lang = 'lu-CD'; // Luba-Katanga (closest to Tshiluba)
    } else if (targetLanguage?.includes('yoruba')) {
      recognition.lang = 'yo-NG'; // Yoruba (Nigeria)
    } else if (targetLanguage?.includes('french') || targetLanguage?.includes('français')) {
      recognition.lang = 'fr-FR';
    } else {
      recognition.lang = 'en-US';
    }

    recognition.onstart = () => {
      setIsRecording(true);
      setInterimTranscript('');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }

      if (final) {
        setValue(prev => (prev + ' ' + final).trim());
        setInterimTranscript('');
      } else {
        setInterimTranscript(interim);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('[COMPOSER] Speech recognition error:', event.error);
      setIsRecording(false);
      setInterimTranscript('');
    };

    recognition.onend = () => {
      setIsRecording(false);
      setInterimTranscript('');
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [speechSupported, conv?.courseContext?.targetLanguage]);

  // Stop speech recognition
  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsRecording(false);
    setInterimTranscript('');
  }, []);

  const handleVoiceToggle = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const sendSuggestion = (suggestion: string) => {
    if (conv && conv.messages.length === 0) {
      const title = suggestion.length > 50 ? suggestion.substring(0, 47) + '...' : suggestion;
      if (activeId) updateConversation(activeId, { title });
    }
    if (activeId) addUserMessage(activeId, suggestion);
    sendUserMessage(suggestion, '');
  };

  return (
    <div className="px-4 py-3 sm:px-6 sm:py-4">
      {/* Quick suggestions - only show on empty conversation */}
      {!conv?.messages?.length && (
        <div className="mb-3 flex flex-wrap gap-2">
          {[
            "Teach me Lingala basics",
            "Learn Swahili greetings",
            "How to say hello in Tshiluba?",
            "Yoruba for beginners"
          ].map((suggestion, i) => (
            <button
              key={i}
              onClick={() => sendSuggestion(suggestion)}
              className="px-2.5 py-1 text-xs bg-gray-100 dark:bg-[#1F1F23] text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-[#27272A] transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Input container */}
      <div className="flex items-end gap-2">
        {/* Voice button - only show if supported */}
        {speechSupported ? (
          <button
            onClick={handleVoiceToggle}
            className={`flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full transition-colors ${
              isRecording
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-gray-100 dark:bg-[#1F1F23] text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#27272A]'
            }`}
            title={isRecording ? 'Stop recording' : 'Voice input'}
          >
            {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
        ) : (
          <button
            disabled
            className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 dark:bg-[#1F1F23] text-gray-400 dark:text-gray-600 cursor-not-allowed"
            title="Voice input not supported in this browser"
          >
            <MicOff className="w-4 h-4" />
          </button>
        )}

        {/* Textarea */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isRecording ? 'Listening...' : 'Message OpenKola AI...'}
            rows={1}
            className="w-full resize-none px-3.5 py-2.5 bg-gray-100 dark:bg-[#1F1F23] border-0 rounded-2xl text-sm text-black dark:text-white placeholder-gray-500 dark:placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all"
            style={{ minHeight: '40px', maxHeight: '120px' }}
          />
          {/* Interim transcript overlay */}
          {interimTranscript && (
            <div className="absolute left-3.5 right-3.5 top-2.5 text-sm text-gray-400 dark:text-gray-500 italic pointer-events-none">
              {interimTranscript}
            </div>
          )}
        </div>

        {/* Send button */}
        <button
          onClick={onSend}
          disabled={!value.trim()}
          className="flex-shrink-0 w-9 h-9 flex items-center justify-center bg-yellow-400 text-black rounded-full hover:bg-yellow-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          title="Send (Enter)"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      {/* Disclaimer */}
      <p className="text-[10px] text-gray-400 dark:text-[#52525B] mt-2 text-center">
        OpenKola AI can make mistakes. Verify important information.
      </p>
    </div>
  );
}