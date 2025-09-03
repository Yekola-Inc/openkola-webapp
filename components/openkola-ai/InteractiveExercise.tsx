'use client';

import { useState } from 'react';
import { Card, CardBody, CardHeader } from '@heroui/card';
import { Button } from '@heroui/button';
import { RadioGroup, Radio } from '@heroui/radio';
import { Input } from '@heroui/input';
import { Chip } from '@heroui/chip';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';
import { Exercise } from '@/lib/openkola-ai/types';

type Props = {
  exercise: Exercise;
  onComplete?: (result: { correct: boolean; answer: string; score: number }) => void;
};

export default function InteractiveExercise({ exercise, onComplete }: Props) {
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [productionAnswer, setProductionAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleRecognitionSubmit = () => {
    if (!exercise.recognition || !selectedAnswer) return;
    
    const correct = selectedAnswer === exercise.recognition.answer;
    setIsCorrect(correct);
    setShowResult(true);
    
    const score = correct ? 1 : 0;
    onComplete?.({ correct, answer: selectedAnswer, score });
  };

  const handleProductionSubmit = () => {
    if (!exercise.production || !productionAnswer.trim()) return;
    
    // Simple scoring: exact match = 1, partial match = 0.5, no match = 0
    const userAnswer = productionAnswer.toLowerCase().trim();
    const modelAnswer = exercise.production.modelAnswer.toLowerCase().trim();
    const alternatives = exercise.production.alternatives?.map(a => a.toLowerCase().trim()) || [];
    
    let score = 0;
    let correct = false;
    
    if (userAnswer === modelAnswer) {
      score = 1;
      correct = true;
    } else if (alternatives.some(alt => userAnswer === alt)) {
      score = 1;
      correct = true;
    } else if (modelAnswer.includes(userAnswer) || userAnswer.includes(modelAnswer)) {
      score = 0.5;
      correct = false;
    }
    
    setIsCorrect(correct);
    setShowResult(true);
    onComplete?.({ correct, answer: productionAnswer, score });
  };

  const resetExercise = () => {
    setSelectedAnswer('');
    setProductionAnswer('');
    setShowResult(false);
    setIsCorrect(false);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between w-full">
          <h3 className="text-sm font-semibold">Practice Exercise</h3>
          {showResult && (
            <Chip 
              color={isCorrect ? 'success' : 'danger'} 
              variant="flat"
              startContent={isCorrect ? <CheckCircleIcon className="w-4 h-4" /> : <XCircleIcon className="w-4 h-4" />}
            >
              {isCorrect ? 'Correct!' : 'Try again'}
            </Chip>
          )}
        </div>
      </CardHeader>
      
      <CardBody className="pt-0 space-y-4">
        {/* Recognition Exercise */}
        {exercise.recognition && (
          <div className="space-y-3">
            <p className="text-sm font-medium">{exercise.recognition.question}</p>
            
            {!showResult ? (
              <div className="space-y-3">
                <RadioGroup 
                  value={selectedAnswer}
                  onValueChange={setSelectedAnswer}
                >
                  {exercise.recognition.choices.map((choice, idx) => (
                    <Radio key={idx} value={choice}>
                      <span className="text-sm">{choice}</span>
                    </Radio>
                  ))}
                </RadioGroup>
                
                <Button 
                  size="sm"
                  color="primary"
                  isDisabled={!selectedAnswer}
                  onPress={handleRecognitionSubmit}
                >
                  Submit Answer
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900">
                  <div className="flex items-center gap-2 mb-2">
                    {isCorrect ? (
                      <CheckCircleIcon className="w-5 h-5 text-success" />
                    ) : (
                      <XCircleIcon className="w-5 h-5 text-danger" />
                    )}
                    <span className="text-sm font-medium">
                      Your answer: {selectedAnswer}
                    </span>
                  </div>
                  
                  {!isCorrect && (
                    <p className="text-sm text-success mb-2">
                      Correct answer: {exercise.recognition.answer}
                    </p>
                  )}
                  
                  {exercise.recognition.explanation && (
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {exercise.recognition.explanation}
                    </p>
                  )}
                </div>
                
                <Button size="sm" variant="bordered" onPress={resetExercise}>
                  Try Another Question
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Production Exercise */}
        {exercise.production && (
          <div className="space-y-3">
            <p className="text-sm font-medium">{exercise.production.prompt}</p>
            
            {exercise.production.scaffolding && (
              <div className="p-2 bg-secondary-50 dark:bg-secondary-950 rounded text-xs text-secondary-700 dark:text-secondary-300">
                💡 Hint: {exercise.production.scaffolding}
              </div>
            )}
            
            {!showResult ? (
              <div className="space-y-3">
                <Input
                  placeholder="Type your answer here..."
                  value={productionAnswer}
                  onValueChange={setProductionAnswer}
                  size="sm"
                />
                
                <Button 
                  size="sm"
                  color="primary"
                  isDisabled={!productionAnswer.trim()}
                  onPress={handleProductionSubmit}
                >
                  Submit Answer
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900">
                  <div className="flex items-center gap-2 mb-2">
                    {isCorrect ? (
                      <CheckCircleIcon className="w-5 h-5 text-success" />
                    ) : (
                      <XCircleIcon className="w-5 h-5 text-danger" />
                    )}
                    <span className="text-sm font-medium">
                      Your answer: "{productionAnswer}"
                    </span>
                  </div>
                  
                  <p className="text-sm text-success mb-2">
                    Model answer: "{exercise.production.modelAnswer}"
                  </p>
                  
                  {exercise.production.alternatives && exercise.production.alternatives.length > 0 && (
                    <div className="mb-2">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Alternative answers:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {exercise.production.alternatives.map((alt, idx) => (
                          <Chip key={idx} size="sm" variant="bordered">
                            {alt}
                          </Chip>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <Button size="sm" variant="bordered" onPress={resetExercise}>
                  Try Another Question
                </Button>
              </div>
            )}
          </div>
        )}
      </CardBody>
    </Card>
  );
}