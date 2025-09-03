import React from 'react';
import { ProgressData } from '../types';
import { Card, CardBody, CardHeader } from '@heroui/card';
import { Progress } from '@heroui/progress';
import { Chip } from '@heroui/chip';
import { TrendingUp, Target, Calendar, Award } from 'lucide-react';

interface ProgressIndicatorProps {
  progressData: ProgressData;
}

export function ProgressIndicator({ progressData }: ProgressIndicatorProps) {
  const accuracyPercentage = Math.round(progressData.accuracy);
  const completionPercentage = progressData.totalExercises > 0 
    ? Math.round((progressData.completedExercises / progressData.totalExercises) * 100) 
    : 0;

  return (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <h3 className="flex items-center gap-2 text-sm font-medium">
          <TrendingUp className="w-4 h-4" />
          Your Progress
        </h3>
      </CardHeader>
      
      <CardBody className="space-y-4">
        {/* Current Level */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Current Level:</span>
          <Chip size="sm" variant="flat">
            {progressData.currentLevel}
          </Chip>
        </div>

        {/* Target Language */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Learning:</span>
          <span className="text-sm font-medium capitalize">
            {progressData.targetLanguage}
          </span>
        </div>

        {/* Exercise Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Exercises Completed:</span>
            <span className="font-medium">
              {progressData.completedExercises} / {progressData.totalExercises}
            </span>
          </div>
          <Progress value={completionPercentage} className="h-2" />
        </div>

        {/* Accuracy */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <Target className="w-3 h-3" />
              <span className="text-muted-foreground">Accuracy:</span>
            </div>
            <span className={`font-medium ${accuracyPercentage >= 70 ? 'text-green-600' : accuracyPercentage >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
              {accuracyPercentage}%
            </span>
          </div>
          <Progress 
            value={accuracyPercentage} 
            className={`h-2 ${accuracyPercentage >= 70 ? 'text-green-500' : accuracyPercentage >= 50 ? 'text-yellow-500' : 'text-red-500'}`}
          />
        </div>

        {/* Streak */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Award className="w-3 h-3" />
            <span className="text-sm text-muted-foreground">Streak:</span>
          </div>
          <span className="text-sm font-medium">
            {progressData.streakDays} days
          </span>
        </div>

        {/* Last Activity */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>Last activity:</span>
          </div>
          <span>
            {progressData.lastActivity.toLocaleDateString()}
          </span>
        </div>
      </CardBody>
    </Card>
  );
}