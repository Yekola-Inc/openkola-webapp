'use client';

import { Card, CardBody, CardHeader } from '@heroui/card';
import { Chip } from '@heroui/chip';
import { Progress } from '@heroui/progress';
import { Avatar } from '@heroui/avatar';
import { Divider } from '@heroui/divider';
import { useChatStore } from '@/lib/openkola-ai/store';
import { CoachJSON, LearningProgress } from '@/lib/openkola-ai/types';
import { useMemo } from 'react';

const LEVEL_COLORS = {
  A0: 'default',
  A1: 'primary', 
  A2: 'secondary',
  B1: 'success',
  B2: 'warning',
  C1: 'danger',
  C2: 'danger'
} as const;

export default function LearnerProfilePanel() {
  const conv = useChatStore(s => s.getActive());

  // Extract learning data from conversation history
  const learningData = useMemo(() => {
    if (!conv?.messages) return null;

    const assistantMessages = conv.messages.filter(m => m.role === 'assistant' && m.payload);
    if (assistantMessages.length === 0) return null;

    // Get latest data
    const latest = assistantMessages[assistantMessages.length - 1];
    const coachJSON = latest.payload?.coachJSON;
    const learningProgress = latest.payload?.stateDelta?.learningProgress;
    const targetLanguage = latest.payload?.stateDelta?.targetLanguage;

    // Aggregate all detected errors across conversation
    const allErrors = assistantMessages
      .flatMap(m => m.payload?.coachJSON?.errorAnalysis?.detectedErrors || [])
      .reduce((acc, error) => {
        acc[error.type] = (acc[error.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    // Aggregate all concepts mentioned
    const allConcepts = assistantMessages
      .flatMap(m => m.payload?.stateDelta?.learningProgress?.conceptsMastered || [])
      .filter((value, index, self) => self.indexOf(value) === index);

    return {
      coachJSON,
      learningProgress,
      targetLanguage,
      allErrors,
      allConcepts,
      conversationCount: assistantMessages.length,
      totalMessages: conv.messages.length
    };
  }, [conv?.messages]);

  if (!learningData || !learningData.coachJSON) {
    return (
      <div className="h-full p-4 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full mx-auto mb-3 flex items-center justify-center">
            🧠
          </div>
          <p className="text-sm">Start a conversation to see your learning profile</p>
        </div>
      </div>
    );
  }

  const { coachJSON, learningProgress, targetLanguage, allErrors, allConcepts, conversationCount } = learningData;

  const levelProgress = () => {
    const levels = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const currentIndex = levels.indexOf(coachJSON.levelGuess);
    return ((currentIndex + 1) / levels.length) * 100;
  };

  const getLanguageFlag = (language: string) => {
    const flags: Record<string, string> = {
      lingala: '🇨🇩',
      swahili: '🇹🇿',
      tshiluba: '🇨🇩',
      luba: '🇨🇩',
      yoruba: '🇳🇬',
      french: '🇫🇷',
      english: '🇺🇸'
    };
    return flags[language as keyof typeof flags] || '🌍';
  };

  return (
    <div className="h-full flex flex-col p-4 space-y-4 bg-gray-50 dark:bg-gray-950">
      {/* Profile Header */}
      <Card className="w-full">
        <CardBody className="text-center">
          <Avatar 
            size="lg" 
            name="Learner" 
            className="mx-auto mb-3"
            color={LEVEL_COLORS[coachJSON.levelGuess]}
          />
          <h3 className="font-semibold text-lg mb-1">Language Learner</h3>
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-2xl">{getLanguageFlag(targetLanguage || coachJSON.language)}</span>
            <span className="capitalize text-sm text-gray-600">{targetLanguage || coachJSON.language}</span>
          </div>
          <Chip 
            color={LEVEL_COLORS[coachJSON.levelGuess]} 
            variant="flat"
            size="sm"
          >
            {coachJSON.levelGuess} Level
          </Chip>
        </CardBody>
      </Card>

      {/* Learning Progress */}
      <Card className="w-full">
        <CardHeader>
          <h4 className="text-sm font-semibold">Progress Overview</h4>
        </CardHeader>
        <CardBody className="pt-0 space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span>Proficiency Level</span>
              <span>{coachJSON.confidence ? Math.round(coachJSON.confidence * 100) : 0}% confident</span>
            </div>
            <Progress 
              value={levelProgress()} 
              color={LEVEL_COLORS[coachJSON.levelGuess]}
              size="sm"
            />
          </div>

          <Divider />

          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-lg font-semibold text-primary">{conversationCount}</p>
              <p className="text-xs text-gray-600">AI Responses</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-secondary">{allConcepts.length}</p>
              <p className="text-xs text-gray-600">Concepts</p>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Error Patterns */}
      {Object.keys(allErrors).length > 0 && (
        <Card className="w-full">
          <CardHeader>
            <h4 className="text-sm font-semibold">Error Patterns</h4>
          </CardHeader>
          <CardBody className="pt-0">
            <div className="space-y-2">
              {Object.entries(allErrors)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 4)
                .map(([type, count]) => (
                  <div key={type} className="flex justify-between items-center">
                    <span className="text-xs capitalize">{type}</span>
                    <Chip size="sm" color="warning" variant="flat">
                      {count}
                    </Chip>
                  </div>
                ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Recent Concepts */}
      {allConcepts.length > 0 && (
        <Card className="w-full">
          <CardHeader>
            <h4 className="text-sm font-semibold">Learned Concepts</h4>
          </CardHeader>
          <CardBody className="pt-0">
            <div className="flex flex-wrap gap-1">
              {allConcepts.slice(-6).map((concept, idx) => (
                <Chip key={idx} size="sm" color="success" variant="flat">
                  {concept}
                </Chip>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Focus Areas */}
      {learningProgress?.areasNeedingWork && learningProgress.areasNeedingWork.length > 0 && (
        <Card className="w-full">
          <CardHeader>
            <h4 className="text-sm font-semibold">Focus Areas</h4>
          </CardHeader>
          <CardBody className="pt-0">
            <div className="space-y-2">
              {learningProgress.areasNeedingWork.map((area, idx) => (
                <div key={idx} className="p-2 bg-warning-50 dark:bg-warning-950 rounded text-xs">
                  🎯 {area}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Cultural Note */}
      {coachJSON.culturalNote && (
        <Card className="w-full">
          <CardHeader>
            <h4 className="text-sm font-semibold">Cultural Insight</h4>
          </CardHeader>
          <CardBody className="pt-0">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              💡 {coachJSON.culturalNote}
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}