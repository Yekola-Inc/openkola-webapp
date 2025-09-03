"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Icons } from "@/shared/components/icons";

// ========================================
// TYPES
// ========================================

interface FlashCard {
  id: string;
  front: string;
  back: string;
  image?: string;
}

interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

interface FillInBlank {
  id: string;
  text: string; // Text with {{blanks}} to fill
  answers: string[];
}

interface InteractiveContentProps {
  type: "FLASHCARDS" | "MATCHING" | "FILL_BLANKS" | "DRAG_DROP";
  content: any; // JSON content
  onComplete?: (score: number) => void;
}

// ========================================
// COMPOSANT FLASHCARDS
// ========================================

function FlashCards({ cards, onComplete }: { cards: FlashCard[], onComplete?: () => void }) {
  const t = useTranslations('interactive.flashcards');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCards, setKnownCards] = useState<Set<string>>(new Set());

  const currentCard = cards[currentIndex];
  const progress = ((knownCards.size) / cards.length) * 100;

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
    } else if (knownCards.size === cards.length && onComplete) {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsFlipped(false);
    }
  };

  const markAsKnown = () => {
    setKnownCards(prev => new Set(prev).add(currentCard.id));
    handleNext();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {t('cardCounter', { current: currentIndex + 1, total: cards.length })}
        </span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {t('masteredCounter', { mastered: knownCards.size, total: cards.length })}
        </span>
      </div>

      <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2 mb-6">
        <div 
          className="h-2 bg-ai rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div 
        className="relative h-64 cursor-pointer"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className="absolute inset-0 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl transition-all duration-500 hover:shadow-lg"
             style={{
               transformStyle: 'preserve-3d' as any,
               transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
               backfaceVisibility: 'hidden' as any
             }}>
          {/* Face avant */}
          <div className="p-8 flex flex-col items-center justify-center text-center h-full">
            {currentCard.image && (
              <img src={currentCard.image} alt="" className="max-h-32 mb-4" />
            )}
            <p className="text-xl font-semibold text-black dark:text-white">
              {currentCard.front}
            </p>
            <p className="text-sm text-gray-500 mt-4">
              {t('clickToFlip')}
            </p>
          </div>
        </div>

        <div className="absolute inset-0 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl transition-all duration-500"
             style={{
               transformStyle: 'preserve-3d' as any,
               transform: isFlipped ? 'rotateY(0deg)' : 'rotateY(-180deg)',
               backfaceVisibility: 'hidden' as any
             }}>
          {/* Face arrière */}
          <div className="p-8 flex items-center justify-center text-center h-full">
            <p className="text-lg text-black dark:text-white">
              {currentCard.back}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="w-10 h-10 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          title={t('previousCard')}
        >
          <Icons.chevronLeft className="w-5 h-5" />
        </button>

        <div className="flex gap-2">
          {!knownCards.has(currentCard.id) && (
            <button
              onClick={markAsKnown}
              className="w-10 h-10 bg-ai text-white rounded-lg hover:bg-ai/80 transition-colors flex items-center justify-center"
              title={t('iKnowThis')}
            >
              <Icons.check className="w-5 h-5" />
            </button>
          )}
        </div>

        <button
          onClick={handleNext}
          disabled={currentIndex === cards.length - 1 && knownCards.size < cards.length}
          className="w-10 h-10 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          title={t('nextCard')}
        >
          <Icons.chevronRight className="w-5 h-5" />
        </button>
      </div>

      {knownCards.size === cards.length && (
        <div className="border border-ai/20 bg-ai/5 rounded-xl p-4 text-center">
          <Icons.checkCircle className="w-8 h-8 text-ai mx-auto mb-2" />
          <p className="text-ai font-medium">
            {t('congratulationsAllMastered')}
          </p>
        </div>
      )}
    </div>
  );
}

// ========================================
// COMPOSANT MATCHING
// ========================================

function MatchingGame({ pairs, onComplete }: { pairs: MatchingPair[], onComplete?: (score: number) => void }) {
  const t = useTranslations('interactive.matching');
  const [shuffledLeft, setShuffledLeft] = useState<string[]>([]);
  const [shuffledRight, setShuffledRight] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matches, setMatches] = useState<Set<string>>(new Set());
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    // Mélanger les éléments
    const lefts = pairs.map(p => p.left).sort(() => Math.random() - 0.5);
    const rights = pairs.map(p => p.right).sort(() => Math.random() - 0.5);
    setShuffledLeft(lefts);
    setShuffledRight(rights);
  }, [pairs]);

  useEffect(() => {
    if (selectedLeft !== null && selectedRight !== null) {
      checkMatch();
    }
  }, [selectedLeft, selectedRight]);

  const checkMatch = () => {
    if (selectedLeft === null || selectedRight === null) return;

    const leftItem = shuffledLeft[selectedLeft];
    const rightItem = shuffledRight[selectedRight];
    
    const pair = pairs.find(p => p.left === leftItem && p.right === rightItem);
    
    setAttempts(attempts + 1);

    if (pair) {
      setMatches(prev => new Set(prev).add(pair.id));
      setTimeout(() => {
        setSelectedLeft(null);
        setSelectedRight(null);
        
        if (matches.size + 1 === pairs.length && onComplete) {
          const score = Math.max(0, 100 - (attempts - pairs.length) * 5);
          onComplete(score);
        }
      }, 500);
    } else {
      setTimeout(() => {
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 1000);
    }
  };

  const isMatched = (side: 'left' | 'right', item: string) => {
    return Array.from(matches).some(matchId => {
      const pair = pairs.find(p => p.id === matchId);
      return pair && (side === 'left' ? pair.left === item : pair.right === item);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {t('instruction')}
        </span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {t('foundCounter', { found: matches.size, total: pairs.length })}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* Colonne gauche */}
        <div className="space-y-3">
          {shuffledLeft.map((item, index) => {
            const matched = isMatched('left', item);
            return (
              <button
                key={index}
                onClick={() => !matched && setSelectedLeft(index)}
                disabled={matched}
                className={`p-4 rounded-lg border transition-all text-left ${
                  matched
                    ? 'border-ai/30 bg-ai/5 opacity-50 cursor-not-allowed'
                    : selectedLeft === index
                    ? 'border-ai bg-ai/10'
                    : 'border-gray-200 dark:border-gray-800 hover:border-ai/50 cursor-pointer'
                }`}
              >
                <p className="text-black dark:text-white font-medium">
                  {item}
                </p>
              </button>
            );
          })}
        </div>

        {/* Colonne droite */}
        <div className="space-y-3">
          {shuffledRight.map((item, index) => {
            const matched = isMatched('right', item);
            return (
              <button
                key={index}
                onClick={() => !matched && setSelectedRight(index)}
                disabled={matched}
                className={`p-4 rounded-lg border transition-all text-left ${
                  matched
                    ? 'border-ai/30 bg-ai/5 opacity-50 cursor-not-allowed'
                    : selectedRight === index
                    ? 'border-ai bg-ai/10'
                    : 'border-gray-200 dark:border-gray-800 hover:border-ai/50 cursor-pointer'
                }`}
              >
                <p className="text-black dark:text-white font-medium">
                  {item}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {matches.size === pairs.length && (
        <div className="border border-ai/20 bg-ai/5 rounded-xl p-4 text-center">
          <Icons.trophy className="w-8 h-8 text-ai mx-auto mb-2" />
          <p className="text-ai font-medium">
            {t('excellent', { attempts })}
          </p>
        </div>
      )}
    </div>
  );
}

// ========================================
// COMPOSANT FILL IN THE BLANKS
// ========================================

function FillInTheBlanks({ exercise, onComplete }: { exercise: FillInBlank, onComplete?: (score: number) => void }) {
  const t = useTranslations('interactive.fillBlanks');
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [autoSubmitTimer, setAutoSubmitTimer] = useState<NodeJS.Timeout | null>(null);

  // Extraire les blancs du texte
  const blanks = exercise.text.match(/\{\{(\d+)\}\}/g) || [];
  const blankCount = blanks.length;

  useEffect(() => {
    setUserAnswers(new Array(blankCount).fill(''));
  }, [blankCount]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (autoSubmitTimer) {
        clearTimeout(autoSubmitTimer);
      }
    };
  }, [autoSubmitTimer]);

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...userAnswers];
    newAnswers[index] = value;
    setUserAnswers(newAnswers);
    
    // Clear previous timer
    if (autoSubmitTimer) {
      clearTimeout(autoSubmitTimer);
    }
    
    // Check if all fields are filled
    const allFilled = newAnswers.every(answer => answer.trim().length > 0);
    
    if (allFilled && !showResults) {
      // Auto-submit after 1.5 seconds of inactivity
      const timer = setTimeout(() => {
        handleSubmit();
      }, 1500);
      setAutoSubmitTimer(timer);
    }
  };

  const handleSubmit = () => {
    let correct = 0;
    userAnswers.forEach((answer, index) => {
      if (answer.toLowerCase().trim() === exercise.answers[index].toLowerCase().trim()) {
        correct++;
      }
    });

    const calculatedScore = (correct / blankCount) * 100;
    setScore(calculatedScore);
    setShowResults(true);

    if (onComplete) {
      onComplete(calculatedScore);
    }
  };

  const renderText = () => {
    let processedText = exercise.text;
    blanks.forEach((blank, index) => {
      const input = showResults ? (
        <span className={`font-bold ${
          userAnswers[index].toLowerCase().trim() === exercise.answers[index].toLowerCase().trim()
            ? 'text-green-600'
            : 'text-red-600'
        }`}>
          {userAnswers[index] || '_____'}
          {userAnswers[index].toLowerCase().trim() !== exercise.answers[index].toLowerCase().trim() && (
            <span className="text-green-600 ml-2">({exercise.answers[index]})</span>
          )}
        </span>
      ) : (
        <input
          type="text"
          value={userAnswers[index] || ''}
          onChange={(e) => handleAnswerChange(index, e.target.value)}
          className="inline-block w-32 px-2 py-1 mx-1 border-b-2 border-ai bg-transparent text-black dark:text-white focus:outline-none"
          placeholder={t('placeholder')}
        />
      );

      processedText = processedText.replace(blank, `<span data-index="${index}"></span>`);
    });

    return (
      <div className="text-lg font-ai-body text-black dark:text-white leading-relaxed">
        {processedText.split(/<span data-index="\d+"><\/span>/).map((part, index) => (
          <span key={index}>
            {part}
            {index < blanks.length && (showResults ? (
              <span className={`font-bold ${
                userAnswers[index].toLowerCase().trim() === exercise.answers[index].toLowerCase().trim()
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}>
                {userAnswers[index] || '_____'}
                {userAnswers[index].toLowerCase().trim() !== exercise.answers[index].toLowerCase().trim() && (
                  <span className="text-green-600 ml-2">({exercise.answers[index]})</span>
                )}
              </span>
            ) : (
              <input
                type="text"
                value={userAnswers[index] || ''}
                onChange={(e) => handleAnswerChange(index, e.target.value)}
                className="inline-block w-32 px-2 py-1 mx-1 border-b-2 border-ai bg-transparent text-black dark:text-white focus:outline-none"
                placeholder={t('placeholder')}
              />
            ))}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
        <h4 className="text-lg font-semibold text-black dark:text-white mb-4">
          {t('title')}
        </h4>
        {renderText()}
      </div>

      {/* Progress indicator */}
      {!showResults && (
        <div className="flex flex-col items-center space-y-3">
          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
            <span>{t('progress')}</span>
            <span className="font-medium">
              {userAnswers.filter(a => a.trim()).length} / {blankCount}
            </span>
          </div>
          
          {/* Auto-submit indicator */}
          {userAnswers.every(a => a.trim()) && autoSubmitTimer && (
            <div className="flex items-center space-x-2 text-sm text-ai">
              <div className="w-2 h-2 bg-ai rounded-full animate-pulse"></div>
              <span>{t('autoValidating')}</span>
            </div>
          )}
          
          {/* Manual submit button - only show if not all filled or no timer */}
          {(!userAnswers.every(a => a.trim()) || !autoSubmitTimer) && userAnswers.some(a => a.trim()) && (
            <button
              onClick={handleSubmit}
              className="text-sm text-ai hover:text-ai/80 transition-colors underline"
            >
              {t('checkNow')}
            </button>
          )}
        </div>
      )}
      
      {showResults && (
        <div className={`border rounded-xl p-4 text-center ${
          score === 100 
            ? 'border-ai/20 bg-ai/5'
            : 'border-accent/20 bg-accent/5'
        }`}>
          <Icons.trophy className={`w-8 h-8 ${
            score === 100 ? 'text-ai' : 'text-accent'
          } mx-auto mb-2`} />
          <p className={`font-medium ${
            score === 100 ? 'text-ai' : 'text-accent'
          }`}>
            {t('score', { score: Math.round(score) })}
          </p>
        </div>
      )}
    </div>
  );
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function InteractiveContent({ type, content, onComplete }: InteractiveContentProps) {
  const t = useTranslations('interactive.errors');
  let parsedContent;
  
  try {
    parsedContent = typeof content === 'string' ? JSON.parse(content) : content;
  } catch (error) {
    console.error("Error parsing interactive content:", error);
    return (
      <div className="border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20 rounded-xl p-6 text-center">
        <Icons.alertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
        <p className="text-red-600 dark:text-red-400 font-medium mb-2">
          {t('invalidContent')}
        </p>
        <p className="text-sm text-red-500">
          {t('cannotRead')}
        </p>
      </div>
    );
  }

  switch (type) {
    case "FLASHCARDS":
      return <FlashCards cards={parsedContent.cards || []} onComplete={() => onComplete?.(100)} />;
    
    case "MATCHING":
      return <MatchingGame pairs={parsedContent.pairs || []} onComplete={onComplete} />;
    
    case "FILL_BLANKS":
      return <FillInTheBlanks exercise={parsedContent} onComplete={onComplete} />;
    
    default:
      return (
        <div className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl p-6 text-center">
          <Icons.info className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400 font-medium">
            {t('unsupportedType', { type })}
          </p>
        </div>
      );
  }
}