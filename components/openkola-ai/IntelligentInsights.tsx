'use client';

import { Card, CardBody, CardHeader } from '@heroui/card';
import { Chip } from '@heroui/chip';
import { Progress } from '@heroui/progress';
// Badge is not available in current HeroUI setup, use Chip instead
import { Divider } from '@heroui/divider';
import { Button } from '@heroui/button';
import { CoachJSON, LearningProgress, ErrorAnalysis } from '@/lib/openkola-ai/types';
import InteractiveExercise from './InteractiveExercise';

type Props = {
  coachJSON?: CoachJSON;
  learningProgress?: LearningProgress;
  onExerciseStart?: (exercise: any) => void;
};

const LEVEL_COLORS = {
  A0: 'default',
  A1: 'primary', 
  A2: 'secondary',
  B1: 'success',
  B2: 'warning',
  C1: 'danger',
  C2: 'danger'
} as const;

const SEVERITY_COLORS = {
  low: 'success',
  medium: 'warning', 
  high: 'danger'
} as const;

const ERROR_TYPE_LABELS = {
  phonetic: 'Pronunciation',
  morphological: 'Word Formation',
  syntactic: 'Grammar',
  lexical: 'Vocabulary',
  pragmatic: 'Cultural Usage'
} as const;

export default function IntelligentInsights({ coachJSON, learningProgress, onExerciseStart }: Props) {
  if (!coachJSON) return null;

  const levelProgress = () => {
    const levels = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const currentIndex = levels.indexOf(coachJSON.levelGuess);
    return ((currentIndex + 1) / levels.length) * 100;
  };

  return (
    <div className="space-y-4">
      {/* Language & Level Status */}
      <Card className="w-full">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between w-full">
            <h4 className="text-sm font-semibold">Learning Status</h4>
            <Chip 
              size="sm" 
              color={LEVEL_COLORS[coachJSON.levelGuess] || 'default'}
              variant="flat"
            >
              {coachJSON.levelGuess} Level
            </Chip>
          </div>
        </CardHeader>
        <CardBody className="pt-0">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="capitalize">{coachJSON.language}</span>
                <span>{coachJSON.confidence ? Math.round(coachJSON.confidence * 100) : 0}% confident</span>
              </div>
              <Progress 
                value={levelProgress()} 
                color={LEVEL_COLORS[coachJSON.levelGuess] || 'default'}
                size="sm"
              />
            </div>
            
            {coachJSON.culturalNote && (
              <div className="p-2 bg-primary-50 dark:bg-primary-950 rounded-lg">
                <p className="text-xs text-primary-700 dark:text-primary-300">
                  💡 {coachJSON.culturalNote}
                </p>
              </div>
            )}
          </div>
        </CardBody>
      </Card>

      {/* Error Analysis */}
      {coachJSON.errorAnalysis && coachJSON.errorAnalysis.detectedErrors.length > 0 && (
        <Card className="w-full">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between w-full">
              <h4 className="text-sm font-semibold">Error Analysis</h4>
              <Chip 
                size="sm" 
                color={SEVERITY_COLORS[coachJSON.errorAnalysis.severity]}
                variant="flat"
              >
                {coachJSON.errorAnalysis.severity}
              </Chip>
            </div>
          </CardHeader>
          <CardBody className="pt-0">
            <div className="space-y-2">
              {coachJSON.errorAnalysis.detectedErrors.slice(0, 3).map((error, idx) => (
                <div key={idx} className="flex items-start gap-2 p-2 bg-gray-50 dark:bg-gray-900 rounded">
                  <Chip 
                    size="sm"
                    color="secondary"
                    variant="flat"
                  >
                    {ERROR_TYPE_LABELS[error.type]}
                  </Chip>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                      "{error.text}"
                    </p>
                    {error.correction && (
                      <p className="text-xs text-success-600 dark:text-success-400">
                        → {error.correction}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Learning Progress */}
      {learningProgress && (
        <Card className="w-full">
          <CardHeader className="pb-2">
            <h4 className="text-sm font-semibold">Progress Tracking</h4>
          </CardHeader>
          <CardBody className="pt-0">
            <div className="space-y-3">
              {learningProgress.conceptsMastered && learningProgress.conceptsMastered.length > 0 && (
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Recent Concepts</p>
                  <div className="flex flex-wrap gap-1">
                    {learningProgress.conceptsMastered.slice(-3).map((concept, idx) => (
                      <Chip key={idx} size="sm" color="success" variant="flat">
                        {concept}
                      </Chip>
                    ))}
                  </div>
                </div>
              )}
              
              {learningProgress.areasNeedingWork && learningProgress.areasNeedingWork.length > 0 && (
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Focus Areas</p>
                  <div className="flex flex-wrap gap-1">
                    {learningProgress.areasNeedingWork.slice(0, 2).map((area, idx) => (
                      <Chip key={idx} size="sm" color="warning" variant="flat">
                        {area}
                      </Chip>
                    ))}
                  </div>
                </div>
              )}

              {learningProgress.suggestedFocus && (
                <div className="p-2 bg-secondary-50 dark:bg-secondary-950 rounded-lg">
                  <p className="text-xs text-secondary-700 dark:text-secondary-300">
                    🎯 Next: {learningProgress.suggestedFocus}
                  </p>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Interactive Exercises */}
      {coachJSON.exercises && (
        <InteractiveExercise 
          exercise={coachJSON.exercises}
          onComplete={(result) => {
            console.log('Exercise completed:', result);
            onExerciseStart?.(result);
          }}
        />
      )}

      {/* Language Examples */}
      {coachJSON.examples && coachJSON.examples.length > 0 && (
        <Card className="w-full">
          <CardHeader className="pb-2">
            <h4 className="text-sm font-semibold">Examples</h4>
          </CardHeader>
          <CardBody className="pt-0">
            <div className="space-y-2">
              {coachJSON.examples.slice(0, 2).map((example, idx) => (
                <div key={idx} className="p-2 border rounded-lg">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-xs text-gray-600 dark:text-gray-400">{example.L1}</p>
                    <p className="text-xs font-medium">{example.L2}</p>
                  </div>
                  {example.gloss && (
                    <p className="text-xs text-primary-600 dark:text-primary-400">{example.gloss}</p>
                  )}
                  {example.cultural_context && (
                    <p className="text-xs text-gray-500 italic mt-1">{example.cultural_context}</p>
                  )}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Pronunciation Tips */}
      {coachJSON.pronunciation?.tips && (
        <Card className="w-full">
          <CardHeader className="pb-2">
            <h4 className="text-sm font-semibold">Pronunciation</h4>
          </CardHeader>
          <CardBody className="pt-0">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              🗣️ {coachJSON.pronunciation.tips}
            </p>
            {coachJSON.pronunciation.commonMistakes && coachJSON.pronunciation.commonMistakes.length > 0 && (
              <div className="mt-2">
                <p className="text-xs text-warning-600 dark:text-warning-400 mb-1">Common mistakes:</p>
                <div className="flex flex-wrap gap-1">
                  {coachJSON.pronunciation.commonMistakes.slice(0, 2).map((mistake, idx) => (
                    <Chip key={idx} size="sm" color="warning" variant="flat">
                      {mistake}
                    </Chip>
                  ))}
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}