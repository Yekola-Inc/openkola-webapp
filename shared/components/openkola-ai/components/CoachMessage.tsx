import React, { useState } from 'react';
import { CoachMessage as CoachMessageType } from '../types';
import { Card, CardBody } from '@heroui/card';
import { Button } from '@heroui/button';
import { Chip } from '@heroui/chip';
import { User, Bot, BookOpen, MessageSquare, Volume2, Info } from 'lucide-react';
import { ExerciseCard } from './ExerciseCard';

interface CoachMessageProps {
  message: CoachMessageType;
  onQuickReply?: (reply: string) => void;
  onCompleteExercise?: (exerciseId: string, userAnswer: string) => void;
}

export function CoachMessage({ 
  message, 
  onQuickReply, 
  onCompleteExercise 
}: CoachMessageProps) {
  const [showDetails, setShowDetails] = useState(false);
  const isUser = message.role === 'user';
  const coachResponse = message.coachResponse;

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[85%] ${isUser ? 'order-2' : 'order-1'}`}>
        {/* Avatar */}
        <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          <div className={`
            flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
            ${isUser ? 'bg-blue-500' : 'bg-green-500'}
          `}>
            {isUser ? (
              <User className="w-4 h-4 text-white" />
            ) : (
              <Bot className="w-4 h-4 text-white" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            {/* Message Content */}
            <Card className={`
              ${isUser 
                ? 'bg-blue-50 border-blue-200' 
                : 'bg-green-50 border-green-200'
              }
            `}>
              <CardBody className="p-3">
                <div className="space-y-2">
                  {/* Main message */}
                  <p className="text-sm whitespace-pre-wrap">
                    {message.content}
                  </p>

                  {/* Coach metadata */}
                  {!isUser && message.metadata && (
                    <div className="flex flex-wrap gap-1">
                      {message.metadata.language && (
                        <Chip variant="bordered" size="sm">
                          {message.metadata.language}
                        </Chip>
                      )}
                      {message.metadata.level && (
                        <Chip variant="bordered" size="sm">
                          Level: {message.metadata.level}
                        </Chip>
                      )}
                      {message.metadata.confidence && (
                        <Chip variant="bordered" size="sm">
                          {Math.round(message.metadata.confidence * 100)}% confidence
                        </Chip>
                      )}
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>

            {/* Coach Response Features */}
            {!isUser && coachResponse && (
              <div className="mt-3 space-y-3">
                {/* Quick Replies */}
                {coachResponse.quickReplies && coachResponse.quickReplies.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {coachResponse.quickReplies.map((reply, index) => (
                      <Button
                        key={index}
                        variant="bordered"
                        size="sm"
                        onClick={() => onQuickReply?.(reply)}
                        className="text-xs h-7"
                      >
                        {reply}
                      </Button>
                    ))}
                  </div>
                )}

                {/* Exercises */}
                {coachResponse.coachJSON.exercises && onCompleteExercise && (
                  <div className="space-y-2">
                    {coachResponse.coachJSON.exercises.recognition && (
                      <ExerciseCard
                        exercise={{
                          id: `recognition_${message.id}`,
                          type: 'recognition',
                          question: coachResponse.coachJSON.exercises.recognition.question,
                          choices: coachResponse.coachJSON.exercises.recognition.choices,
                          correctAnswer: coachResponse.coachJSON.exercises.recognition.answer,
                          isCompleted: false
                        }}
                        onComplete={onCompleteExercise}
                      />
                    )}
                    
                    {coachResponse.coachJSON.exercises.production && (
                      <ExerciseCard
                        exercise={{
                          id: `production_${message.id}`,
                          type: 'production',
                          question: coachResponse.coachJSON.exercises.production.prompt,
                          correctAnswer: coachResponse.coachJSON.exercises.production.modelAnswer,
                          isCompleted: false
                        }}
                        onComplete={onCompleteExercise}
                      />
                    )}
                  </div>
                )}

                {/* Examples */}
                {coachResponse.coachJSON.examples && coachResponse.coachJSON.examples.length > 0 && (
                  <Card className="border-amber-200 bg-amber-50">
                    <CardBody className="p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen className="w-4 h-4 text-amber-600" />
                        <span className="text-sm font-medium text-amber-800">Examples</span>
                      </div>
                      <div className="space-y-2">
                        {coachResponse.coachJSON.examples.map((example, index) => (
                          <div key={index} className="text-sm">
                            <div className="font-medium">{example.L1}</div>
                            <div className="text-muted-foreground">{example.L2}</div>
                            {example.gloss && (
                              <div className="text-xs text-amber-600 italic">
                                ({example.gloss})
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardBody>
                  </Card>
                )}

                {/* Cultural Note */}
                {coachResponse.coachJSON.culturalNote && (
                  <Card className="border-purple-200 bg-purple-50">
                    <CardBody className="p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Info className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-800">Cultural Note</span>
                      </div>
                      <p className="text-sm text-purple-700">
                        {coachResponse.coachJSON.culturalNote}
                      </p>
                    </CardBody>
                  </Card>
                )}

                {/* Detailed Info Toggle */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowDetails(!showDetails)}
                  className="text-xs text-muted-foreground h-6"
                >
                  {showDetails ? 'Hide details' : 'Show details'}
                </Button>

                {/* Detailed Info */}
                {showDetails && coachResponse && (
                  <Card className="border-gray-200 bg-gray-50">
                    <CardBody className="p-3 text-xs space-y-2">
                      <div><strong>Goal:</strong> {coachResponse.coachJSON.goal}</div>
                      <div><strong>Explanation:</strong> {coachResponse.coachJSON.explanation}</div>
                      {coachResponse.coachJSON.grammar.notes.length > 0 && (
                        <div>
                          <strong>Grammar:</strong>
                          <ul className="list-disc list-inside ml-2">
                            {coachResponse.coachJSON.grammar.notes.map((note, index) => (
                              <li key={index}>{note}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {coachResponse.stateDelta.nextSuggestedGoal && (
                        <div><strong>Next Goal:</strong> {coachResponse.stateDelta.nextSuggestedGoal}</div>
                      )}
                    </CardBody>
                  </Card>
                )}
              </div>
            )}

            {/* Timestamp */}
            <div className={`text-xs text-muted-foreground mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}