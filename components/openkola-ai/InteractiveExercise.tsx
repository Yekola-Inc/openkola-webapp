'use client';

import { useState, useEffect } from 'react';
import { Card, CardBody, CardHeader } from '@heroui/card';
import { Button } from '@heroui/button';
import { RadioGroup, Radio } from '@heroui/radio';
import { Input } from '@heroui/input';
import { Chip } from '@heroui/chip';
import { Spinner } from '@heroui/spinner';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';
import { Exercise } from '@/lib/openkola-ai/types';
import { useWs, setExerciseResultCallback, ExerciseResult } from '@/lib/openkola-ai/wsClient';
import { useChatStore } from '@/lib/openkola-ai/store';

type Props = {
  exercise: Exercise;
  onComplete?: (result: { correct: boolean; answer: string; score: number }) => void;
};

export default function InteractiveExercise({ exercise, onComplete }: Props) {
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [productionAnswer, setProductionAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [aiResult, setAiResult] = useState<ExerciseResult | null>(null);

  // Get session ID from store
  const active = useChatStore(state => state.getActive());
  const sessionId = active?.id || null;

  // Get evaluateExercise function from wsClient
  const { evaluateExercise } = useWs(sessionId);

  // Register callback for exercise results
  useEffect(() => {
    setExerciseResultCallback((result: ExerciseResult) => {
      console.log('[EXERCISE] Received AI evaluation:', result);
      setAiResult(result);
      setIsCorrect(result.correct);
      setShowResult(true);
      setIsLoading(false);
      onComplete?.({
        correct: result.correct,
        answer: selectedAnswer || productionAnswer,
        score: result.score
      });
    });

    return () => {
      setExerciseResultCallback(null);
    };
  }, [selectedAnswer, productionAnswer, onComplete]);

  const handleRecognitionSubmit = () => {
    if (!exercise.recognition || !selectedAnswer) return;

    setIsLoading(true);
    evaluateExercise(exercise, selectedAnswer, 'recognition');
  };

  const handleProductionSubmit = () => {
    if (!exercise.production || !productionAnswer.trim()) return;

    setIsLoading(true);
    evaluateExercise(exercise, productionAnswer, 'production');
  };

  const resetExercise = () => {
    setSelectedAnswer('');
    setProductionAnswer('');
    setShowResult(false);
    setIsCorrect(false);
    setAiResult(null);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between w-full">
          <h3 className="text-sm font-semibold">Practice Exercise</h3>
          {isLoading && (
            <Chip
              color="primary"
              variant="flat"
              startContent={<Spinner size="sm" />}
            >
              Evaluating...
            </Chip>
          )}
          {showResult && !isLoading && (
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
                  isDisabled={isLoading}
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
                  isDisabled={!selectedAnswer || isLoading}
                  isLoading={isLoading}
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

                  {/* AI Feedback */}
                  {aiResult && (
                    <>
                      {aiResult.feedback && (
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                          {aiResult.feedback}
                        </p>
                      )}

                      {!isCorrect && aiResult.correctAnswer && (
                        <p className="text-sm text-success mb-2">
                          Correct answer: {aiResult.correctAnswer}
                        </p>
                      )}

                      {aiResult.explanation && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                          {aiResult.explanation}
                        </p>
                      )}

                      {aiResult.encouragement && (
                        <p className="text-xs text-primary italic">
                          {aiResult.encouragement}
                        </p>
                      )}
                    </>
                  )}

                  {/* Fallback to static explanation if no AI result */}
                  {!aiResult && exercise.recognition.explanation && (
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
                Hint: {exercise.production.scaffolding}
              </div>
            )}

            {!showResult ? (
              <div className="space-y-3">
                <Input
                  placeholder="Type your answer here..."
                  value={productionAnswer}
                  onValueChange={setProductionAnswer}
                  size="sm"
                  isDisabled={isLoading}
                />

                <Button
                  size="sm"
                  color="primary"
                  isDisabled={!productionAnswer.trim() || isLoading}
                  isLoading={isLoading}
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

                  {/* AI Feedback */}
                  {aiResult && (
                    <>
                      {aiResult.feedback && (
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                          {aiResult.feedback}
                        </p>
                      )}

                      <p className="text-sm text-success mb-2">
                        Model answer: "{aiResult.correctAnswer || exercise.production.modelAnswer}"
                      </p>

                      {aiResult.explanation && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                          {aiResult.explanation}
                        </p>
                      )}

                      {aiResult.encouragement && (
                        <p className="text-xs text-primary italic">
                          {aiResult.encouragement}
                        </p>
                      )}
                    </>
                  )}

                  {/* Fallback to static alternatives if no AI result */}
                  {!aiResult && exercise.production.alternatives && exercise.production.alternatives.length > 0 && (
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
