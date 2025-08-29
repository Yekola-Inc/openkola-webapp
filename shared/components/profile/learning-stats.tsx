"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Progress } from "@heroui/progress";
import { Icons } from "@/shared/components/icons";
import { Button } from "@/shared/components/ui/button";
import { Tabs, Tab } from "@heroui/tabs";

// ========================================
// TYPES
// ========================================

interface LearningStats {
  totalCoursesEnrolled: number;
  coursesCompleted: number;
  coursesInProgress: number;
  totalHoursLearned: number;
  currentStreak: number;
  longestStreak: number;
  totalQuizzesPassed: number;
  averageQuizScore: number;
  certificatesEarned: number;
  favoriteSubjects: string[];
  learningHistory: {
    date: string;
    hoursLearned: number;
  }[];
  achievements: Achievement[];
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  progress?: number;
  target?: number;
}

interface LearningStatsProps {
  userId: string;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function LearningStats({ userId }: LearningStatsProps) {
  const [stats, setStats] = useState<LearningStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    loadStats();
  }, [userId]);

  const loadStats = async () => {
    try {
      setIsLoading(true);
      
      // Load les stats de base
      const response = await fetch("/api/v1/user/stats", {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        
        // Simuler des données supplémentaires (to be replaced by de vraies données)
        const enhancedStats: LearningStats = {
          ...data,
          totalQuizzesPassed: 15,
          averageQuizScore: 85,
          certificatesEarned: data.coursesCompleted || 0,
          favoriteSubjects: ["Lingala", "Culture africaine", "Histoire"],
          learningHistory: generateMockHistory(),
          achievements: generateMockAchievements(data)
        };
        
        setStats(enhancedStats);
      }
    } catch (error) {
      console.error("Erreur chargement stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateMockHistory = () => {
    const history = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      history.push({
        date: date.toISOString(),
        hoursLearned: Math.random() * 3
      });
    }
    return history;
  };

  const generateMockAchievements = (data: any): Achievement[] => {
    return [
      {
        id: "1",
        title: "Premier pas",
        description: "Inscrivez-vous à votre premier cours",
        icon: "rocket",
        unlockedAt: data.totalCoursesEnrolled > 0 ? new Date().toISOString() : undefined,
        progress: Math.min(data.totalCoursesEnrolled, 1),
        target: 1
      },
      {
        id: "2",
        title: "Apprenant assidu",
        description: "Complétez 5 cours",
        icon: "trophy",
        unlockedAt: data.coursesCompleted >= 5 ? new Date().toISOString() : undefined,
        progress: data.coursesCompleted,
        target: 5
      },
      {
        id: "3",
        title: "Polyglotte en herbe",
        description: "Apprenez 3 langues différentes",
        icon: "languages",
        progress: 1,
        target: 3
      },
      {
        id: "4",
        title: "Marathon d'apprentissage",
        description: "Accumulez 100 heures d'apprentissage",
        icon: "clock",
        progress: data.totalHoursLearned,
        target: 100
      },
      {
        id: "5",
        title: "Expert certifié",
        description: "Obtenez 10 certificats",
        icon: "award",
        progress: data.coursesCompleted || 0,
        target: 10
      },
      {
        id: "6",
        title: "Streak de feu",
        description: "Maintenez une série de 30 jours",
        icon: "zap",
        progress: data.currentStreak || 0,
        target: 30
      }
    ];
  };

  const getAchievementIcon = (iconName: string) => {
    const iconMap: { [key: string]: any } = {
      rocket: Icons.rocket,
      trophy: Icons.trophy,
      languages: Icons.languages,
      clock: Icons.clock,
      award: Icons.award,
      zap: Icons.zap
    };
    const IconComponent = iconMap[iconName] || Icons.star;
    return <IconComponent className="w-6 h-6" />;
  };

  const formatHours = (hours: number) => {
    if (hours < 1) return `${Math.round(hours * 60)} min`;
    return `${hours.toFixed(1)}h`;
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-32 bg-gray-200 dark:bg-gray-800 rounded-lg" />
        <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-lg" />
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Statistiques principales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border border-gray-200 dark:border-gray-800">
          <CardBody className="text-center p-4">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
              <Icons.bookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
              {stats.totalCoursesEnrolled}
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 font-ai-body">
              Cours inscrits
            </p>
          </CardBody>
        </Card>

        <Card className="border border-gray-200 dark:border-gray-800">
          <CardBody className="text-center p-4">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
              <Icons.checkCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
              {stats.coursesCompleted}
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 font-ai-body">
              Cours terminés
            </p>
          </CardBody>
        </Card>

        <Card className="border border-gray-200 dark:border-gray-800">
          <CardBody className="text-center p-4">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
              <Icons.clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
              {stats.totalHoursLearned}h
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 font-ai-body">
              Heures apprises
            </p>
          </CardBody>
        </Card>

        <Card className="border border-gray-200 dark:border-gray-800">
          <CardBody className="text-center p-4">
            <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
              <Icons.zap className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
              {stats.currentStreak}
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 font-ai-body">
              Jours d'affilée
            </p>
          </CardBody>
        </Card>
      </div>

      {/* Tabs pour différentes vues */}
      <Card className="border border-gray-200 dark:border-gray-800">
        <CardBody className="p-6">
          <Tabs 
            selectedKey={activeTab}
            onSelectionChange={(key) => setActiveTab(key as string)}
            className="w-full"
          >
            <Tab key="overview" title="Vue d'ensemble">
              <div className="space-y-6 mt-6">
                {/* Progression globale */}
                <div>
                  <h4 className="text-lg font-ai-title font-semibold text-black dark:text-white mb-4">
                    Progression globale
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Cours in progress</span>
                        <span className="font-semibold">{stats.coursesInProgress}</span>
                      </div>
                      <Progress 
                        value={(stats.coursesCompleted / (stats.totalCoursesEnrolled || 1)) * 100}
                        color="primary"
                        size="sm"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Score moyen aux quiz</span>
                        <span className="font-semibold">{stats.averageQuizScore}%</span>
                      </div>
                      <Progress 
                        value={stats.averageQuizScore}
                        color="success"
                        size="sm"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Certificats obtenus</span>
                        <span className="font-semibold">{stats.certificatesEarned}</span>
                      </div>
                      <Progress 
                        value={(stats.certificatesEarned / (stats.totalCoursesEnrolled || 1)) * 100}
                        color="warning"
                        size="sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Sujets favoris */}
                <div>
                  <h4 className="text-lg font-ai-title font-semibold text-black dark:text-white mb-3">
                    Sujets favoris
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {stats.favoriteSubjects.map((subject, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-ai/10 text-ai rounded-full text-sm font-ai-body"
                      >
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Tab>

            <Tab key="achievements" title="Succès">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                {stats.achievements.map((achievement) => (
                  <Card 
                    key={achievement.id}
                    className={`border transition-all ${
                      achievement.unlockedAt 
                        ? 'border-ai bg-ai/5 dark:bg-ai/10' 
                        : 'border-gray-200 dark:border-gray-800 opacity-60'
                    }`}
                  >
                    <CardBody className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          achievement.unlockedAt
                            ? 'bg-ai text-black'
                            : 'bg-gray-200 dark:bg-gray-800 text-gray-400'
                        }`}>
                          {getAchievementIcon(achievement.icon)}
                        </div>
                        <div className="flex-1">
                          <h5 className="font-ai-title font-semibold text-black dark:text-white">
                            {achievement.title}
                          </h5>
                          <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                            {achievement.description}
                          </p>
                          {achievement.progress !== undefined && achievement.target && (
                            <div className="mt-2">
                              <Progress
                                value={(achievement.progress / achievement.target) * 100}
                                color={achievement.unlockedAt ? "success" : "default"}
                                size="sm"
                              />
                              <p className="text-xs text-gray-500 mt-1">
                                {achievement.progress} / {achievement.target}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>
            </Tab>

            <Tab key="activity" title="Activité">
              <div className="mt-6">
                <h4 className="text-lg font-ai-title font-semibold text-black dark:text-white mb-4">
                  Temps d'apprentissage (7 derniers jours)
                </h4>
                <div className="space-y-2">
                  {stats.learningHistory.map((day, index) => {
                    const date = new Date(day.date);
                    const dayName = date.toLocaleDateString('fr-FR', { weekday: 'short' });
                    const isToday = index === stats.learningHistory.length - 1;
                    
                    return (
                      <div key={index} className="flex items-center gap-3">
                        <span className={`text-sm font-ai-body w-12 ${
                          isToday ? 'font-semibold text-ai' : 'text-gray-600 dark:text-gray-400'
                        }`}>
                          {isToday ? 'Auj.' : dayName}
                        </span>
                        <div className="flex-1">
                          <Progress
                            value={(day.hoursLearned / 3) * 100}
                            color={isToday ? "primary" : "default"}
                            size="sm"
                          />
                        </div>
                        <span className="text-sm font-ai-body text-gray-600 dark:text-gray-400 w-16 text-right">
                          {formatHours(day.hoursLearned)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                        Série currentle
                      </p>
                      <p className="text-2xl font-ai-title font-bold text-black dark:text-white">
                        {stats.currentStreak} jours
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                        Record
                      </p>
                      <p className="text-2xl font-ai-title font-bold text-ai">
                        {stats.longestStreak} jours
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Tab>
          </Tabs>
        </CardBody>
      </Card>
    </div>
  );
}