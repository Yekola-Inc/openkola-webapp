"use client";

import { useState, useEffect } from "react";
import { Card, CardBody } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Progress } from "@heroui/progress";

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
          Carte {currentIndex + 1} / {cards.length}
        </span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          Maîtrisées : {knownCards.size} / {cards.length}
        </span>
      </div>

      <Progress value={progress} color="success" size="sm" className="mb-6" />

      <div 
        className="relative h-64 cursor-pointer"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <Card className="absolute inset-0 border border-gray-200 dark:border-gray-800 transition-all duration-500 hover:shadow-lg"
             style={{
               transformStyle: 'preserve-3d' as any,
               transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
               backfaceVisibility: 'hidden' as any
             }}>
          {/* Face avant */}
          <CardBody className="p-8 flex items-center justify-center text-center">
            {currentCard.image && (
              <img src={currentCard.image} alt="" className="max-h-32 mb-4" />
            )}
            <p className="text-xl font-ai-title font-semibold text-black dark:text-white">
              {currentCard.front}
            </p>
            <p className="text-sm text-gray-500 mt-4">
              Cliquez pour retourner
            </p>
          </CardBody>
        </Card>

        <Card className="absolute inset-0 border border-gray-200 dark:border-gray-800 transition-all duration-500"
             style={{
               transformStyle: 'preserve-3d' as any,
               transform: isFlipped ? 'rotateY(0deg)' : 'rotateY(-180deg)',
               backfaceVisibility: 'hidden' as any
             }}>
          {/* Face arrière */}
          <CardBody className="p-8 flex items-center justify-center text-center">
            <p className="text-lg font-ai-body text-black dark:text-white">
              {currentCard.back}
            </p>
          </CardBody>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          startContent={<Icons.chevronLeft className="w-4 h-4" />}
        >
          Précédent
        </Button>

        <div className="flex gap-2">
          {!knownCards.has(currentCard.id) && (
            <Button
              variant="outline"
              onClick={markAsKnown}
              startContent={<Icons.check className="w-4 h-4" />}
            >
              Je connais
            </Button>
          )}
        </div>

        <Button
          variant="outline"
          onClick={handleNext}
          disabled={currentIndex === cards.length - 1 && knownCards.size < cards.length}
          endContent={<Icons.chevronRight className="w-4 h-4" />}
        >
          Suivant
        </Button>
      </div>

      {knownCards.size === cards.length && (
        <Card className="border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20">
          <CardBody className="p-4 text-center">
            <Icons.checkCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-green-700 dark:text-green-400 font-ai-body">
              Félicitations ! Vous avez maîtrisé toutes les cartes.
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

// ========================================
// COMPOSANT MATCHING
// ========================================

function MatchingGame({ pairs, onComplete }: { pairs: MatchingPair[], onComplete?: (score: number) => void }) {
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
          Associez les paires correspondantes
        </span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          Trouvées : {matches.size} / {pairs.length}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* Colonne gauche */}
        <div className="space-y-3">
          {shuffledLeft.map((item, index) => {
            const matched = isMatched('left', item);
            return (
              <Card
                key={index}
                isPressable={!matched}
                onPress={() => !matched && setSelectedLeft(index)}
                className={`border transition-all ${
                  matched
                    ? 'border-green-500 bg-green-50 dark:bg-green-950/20 opacity-50'
                    : selectedLeft === index
                    ? 'border-ai bg-ai/10'
                    : 'border-gray-200 dark:border-gray-800 hover:border-ai/50'
                }`}
              >
                <CardBody className="p-4">
                  <p className="font-ai-body text-black dark:text-white">
                    {item}
                  </p>
                </CardBody>
              </Card>
            );
          })}
        </div>

        {/* Colonne droite */}
        <div className="space-y-3">
          {shuffledRight.map((item, index) => {
            const matched = isMatched('right', item);
            return (
              <Card
                key={index}
                isPressable={!matched}
                onPress={() => !matched && setSelectedRight(index)}
                className={`border transition-all ${
                  matched
                    ? 'border-green-500 bg-green-50 dark:bg-green-950/20 opacity-50'
                    : selectedRight === index
                    ? 'border-ai bg-ai/10'
                    : 'border-gray-200 dark:border-gray-800 hover:border-ai/50'
                }`}
              >
                <CardBody className="p-4">
                  <p className="font-ai-body text-black dark:text-white">
                    {item}
                  </p>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </div>

      {matches.size === pairs.length && (
        <Card className="border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20">
          <CardBody className="p-4 text-center">
            <Icons.trophy className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-green-700 dark:text-green-400 font-ai-body">
              Excellent ! Vous avez trouvé toutes les paires en {attempts} tentatives.
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

// ========================================
// COMPOSANT FILL IN THE BLANKS
// ========================================

function FillInTheBlanks({ exercise, onComplete }: { exercise: FillInBlank, onComplete?: (score: number) => void }) {
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  // Extraire les blancs du texte
  const blanks = exercise.text.match(/\{\{(\d+)\}\}/g) || [];
  const blankCount = blanks.length;

  useEffect(() => {
    setUserAnswers(new Array(blankCount).fill(''));
  }, [blankCount]);

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...userAnswers];
    newAnswers[index] = value;
    setUserAnswers(newAnswers);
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
          className="inline-block w-32 px-2 py-1 mx-1 border-b-2 border-ai bg-transparent text-black dark:text-white font-ai-body focus:outline-none"
          placeholder="..."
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
                className="inline-block w-32 px-2 py-1 mx-1 border-b-2 border-ai bg-transparent text-black dark:text-white font-ai-body focus:outline-none"
                placeholder="..."
              />
            ))}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card className="border border-gray-200 dark:border-gray-800">
        <CardBody className="p-6">
          <h4 className="text-lg font-ai-title font-semibold text-black dark:text-white mb-4">
            Complétez le texte
          </h4>
          {renderText()}
        </CardBody>
      </Card>

      {!showResults ? (
        <div className="flex justify-center">
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={userAnswers.some(a => !a.trim())}
            startContent={<Icons.check className="w-4 h-4" />}
          >
            Vérifier les réponses
          </Button>
        </div>
      ) : (
        <Card className={`border ${
          score === 100 
            ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20'
            : 'border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/20'
        }`}>
          <CardBody className="p-4 text-center">
            <Icons.trophy className={`w-8 h-8 ${
              score === 100 ? 'text-green-600' : 'text-orange-600'
            } mx-auto mb-2`} />
            <p className={`${
              score === 100 ? 'text-green-700 dark:text-green-400' : 'text-orange-700 dark:text-orange-400'
            } font-ai-body`}>
              Score : {Math.round(score)}%
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function InteractiveContent({ type, content, onComplete }: InteractiveContentProps) {
  const parsedContent = typeof content === 'string' ? JSON.parse(content) : content;

  switch (type) {
    case "FLASHCARDS":
      return <FlashCards cards={parsedContent.cards || []} onComplete={() => onComplete?.(100)} />;
    
    case "MATCHING":
      return <MatchingGame pairs={parsedContent.pairs || []} onComplete={onComplete} />;
    
    case "FILL_BLANKS":
      return <FillInTheBlanks exercise={parsedContent} onComplete={onComplete} />;
    
    default:
      return (
        <Card className="border border-gray-200 dark:border-gray-800">
          <CardBody className="p-6 text-center">
            <Icons.info className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 dark:text-gray-400 font-ai-body">
              Type de contenu interactif non supporté : {type}
            </p>
          </CardBody>
        </Card>
      );
  }
}