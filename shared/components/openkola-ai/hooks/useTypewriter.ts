import { useState, useEffect, useRef } from 'react';

interface UseTypewriterOptions {
  text: string;
  speed?: number;
  startDelay?: number;
  onComplete?: () => void;
  onTextChange?: (text: string) => void;
  enabled?: boolean;
}

export function useTypewriter({
  text,
  speed = 25, // Très rapide : 25ms par caractère
  startDelay = 100,
  onComplete,
  onTextChange,
  enabled = true
}: UseTypewriterOptions) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const indexRef = useRef(0);

  useEffect(() => {
    // Si désactivé, afficher tout le texte immédiatement
    if (!enabled) {
      setDisplayedText(text);
      setIsComplete(true);
      setIsTyping(false);
      onTextChange?.(text);
      return;
    }

    // Reset quand le texte change
    setDisplayedText('');
    setIsComplete(false);
    setIsTyping(false);
    indexRef.current = 0;

    // Si pas de texte, ne rien faire
    if (!text) return;

    // Démarrer après le délai initial
    const startTimeout = setTimeout(() => {
      setIsTyping(true);
      typeNextCharacter();
    }, startDelay);

    return () => {
      clearTimeout(startTimeout);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [text, enabled]);

  const typeNextCharacter = () => {
    if (indexRef.current < text.length) {
      const newText = text.slice(0, indexRef.current + 1);
      setDisplayedText(newText);
      onTextChange?.(newText);
      indexRef.current++;
      
      timeoutRef.current = setTimeout(typeNextCharacter, speed);
    } else {
      // Fin de la frappe
      setIsTyping(false);
      setIsComplete(true);
      onComplete?.();
    }
  };

  const skipToEnd = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setDisplayedText(text);
    setIsTyping(false);
    setIsComplete(true);
    onComplete?.();
  };

  return {
    displayedText,
    isTyping,
    isComplete,
    skipToEnd
  };
}