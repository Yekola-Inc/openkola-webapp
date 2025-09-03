import React, { useState } from 'react';
import { Exercise } from '../types';
import { Button } from '@heroui/button';
import { Card, CardBody, CardHeader } from '@heroui/card';
import { RadioGroup, Radio } from '@heroui/radio';
import { Textarea } from '@heroui/input';
import { CheckCircle, XCircle, BookOpen, MessageSquare } from 'lucide-react';

interface ExerciseCardProps {
  exercise: Exercise;
  onComplete: (exerciseId: string, userAnswer: string) => void;
}

export function ExerciseCard({ exercise, onComplete }: ExerciseCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (selectedAnswer.trim()) {
      onComplete(exercise.id, selectedAnswer);
      setSubmitted(true);
    }
  };

  const isRecognition = exercise.type === 'recognition';
  const icon = isRecognition ? <BookOpen className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />;
  
  return (
    <Card className="mb-4 border-l-4 border-l-blue-500">
      <CardHeader className="pb-3">
        <h3 className="flex items-center gap-2 text-sm font-medium">
          {icon}
          {isRecognition ? 'Recognition Exercise' : 'Production Exercise'}
          {exercise.isCompleted && (
            <span className="ml-auto">
              {exercise.isCorrect ? (
                <CheckCircle className="w-4 h-4 text-green-500" />
              ) : (
                <XCircle className="w-4 h-4 text-red-500" />
              )}
            </span>
          )}
        </h3>
      </CardHeader>
      
      <CardBody>
        <div className="space-y-4">
          <p className="text-sm font-medium">{exercise.question}</p>
          
          {!exercise.isCompleted && (
            <div className="space-y-3">
              {isRecognition && exercise.choices ? (
                <RadioGroup
                  value={selectedAnswer}
                  onValueChange={setSelectedAnswer}
                  className="space-y-2"
                >
                  {exercise.choices.map((choice, index) => (
                    <Radio key={index} value={choice}>
                      {choice}
                    </Radio>
                  ))}
                </RadioGroup>
              ) : (
                <Textarea
                  placeholder="Type your answer here..."
                  value={selectedAnswer}
                  onChange={(e) => setSelectedAnswer(e.target.value)}
                  className="min-h-[80px]"
                />
              )}
              
              <Button
                onClick={handleSubmit}
                disabled={!selectedAnswer.trim() || submitted}
                size="sm"
                className="w-full"
              >
                Submit Answer
              </Button>
            </div>
          )}

          {exercise.isCompleted && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Your answer:</span>
                <span className={exercise.isCorrect ? 'text-green-700' : 'text-red-700'}>
                  {exercise.userAnswer}
                </span>
              </div>
              
              {exercise.feedback && (
                <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                  {exercise.feedback}
                </div>
              )}
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
}