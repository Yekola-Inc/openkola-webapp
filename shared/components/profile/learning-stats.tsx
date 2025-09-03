"use client";

import { useState, useEffect } from "react";
import { Icons } from "@/shared/components/icons";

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
// MAIN COMPONENT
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
      
      // Load basic stats
      const response = await fetch("/api/v1/user/stats", {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        
        // Simulate additional data (to be replaced with real data)
        const enhancedStats: LearningStats = {
          ...data,
          totalQuizzesPassed: 15,
          averageQuizScore: 85,
          certificatesEarned: data.coursesCompleted || 0,
          favoriteSubjects: ["Lingala", "African Culture", "History"],
          learningHistory: generateMockHistory(),
          achievements: generateMockAchievements(data)
        };
        
        setStats(enhancedStats);
      }
    } catch (error) {
      console.error("Error loading stats:", error);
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
        title: "First Steps",
        description: "Enroll in your first course",
        icon: "rocket",
        unlockedAt: data.totalCoursesEnrolled > 0 ? new Date().toISOString() : undefined,
        progress: Math.min(data.totalCoursesEnrolled, 1),
        target: 1
      },
      {
        id: "2",
        title: "Dedicated Learner",
        description: "Complete 5 courses",
        icon: "trophy",
        unlockedAt: data.coursesCompleted >= 5 ? new Date().toISOString() : undefined,
        progress: data.coursesCompleted,
        target: 5
      },
      {
        id: "3",
        title: "Budding Polyglot",
        description: "Learn 3 different languages",
        icon: "languages",
        progress: 1,
        target: 3
      },
      {
        id: "4",
        title: "Learning Marathon",
        description: "Accumulate 100 hours of learning",
        icon: "clock",
        progress: data.totalHoursLearned,
        target: 100
      },
      {
        id: "5",
        title: "Certified Expert",
        description: "Earn 10 certificates",
        icon: "award",
        progress: data.coursesCompleted || 0,
        target: 10
      },
      {
        id: "6",
        title: "Fire Streak",
        description: "Maintain a 30-day streak",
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
    if (hours < 1) return `${Math.round(hours * 60)}m`;
    return `${hours.toFixed(1)}h`;
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-32 bg-gray-100 dark:bg-[#18181B] rounded-lg" />
        <div className="h-64 bg-gray-100 dark:bg-[#18181B] rounded-lg" />
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Main Statistics Grid - Vapi style */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-gray-200 dark:bg-[#27272A] rounded-lg overflow-hidden">
        <div className="bg-white dark:bg-[#0E0E13] p-8 hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200">
          <div className="text-4xl font-light text-black dark:text-white mb-2 tracking-tight">
            {stats.totalCoursesEnrolled}
          </div>
          <div className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
            Courses Enrolled
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E0E13] p-8 hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200">
          <div className="text-4xl font-light text-black dark:text-white mb-2 tracking-tight">
            {stats.coursesCompleted}
          </div>
          <div className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
            Completed
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E0E13] p-8 hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200">
          <div className="text-4xl font-light text-black dark:text-white mb-2 tracking-tight">
            {stats.totalHoursLearned}h
          </div>
          <div className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
            Hours Learned
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E0E13] p-8 hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200">
          <div className="text-4xl font-light text-black dark:text-white mb-2 tracking-tight">
            {stats.currentStreak}
          </div>
          <div className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
            Day Streak
          </div>
        </div>
      </div>

      {/* Tabs - Vapi minimal style */}
      <div>
        <div className="flex gap-2 mb-8 border-b border-gray-200 dark:border-[#27272A] pb-4">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'achievements', label: 'Achievements' },
            { key: 'activity', label: 'Activity' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 text-sm font-medium tracking-wide transition-colors duration-200 ${
                activeTab === tab.key 
                  ? 'text-black dark:text-white bg-gray-100 dark:bg-[#18181B]' 
                  : 'text-gray-500 dark:text-[#71717A] hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#18181B]/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* Global Progress */}
            <div className="border border-gray-200 dark:border-[#27272A] rounded-lg p-8 bg-white dark:bg-[#0E0E13]">
              <h3 className="text-xl font-light text-black dark:text-white mb-6 tracking-tight">
                Global Progress
              </h3>
              
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500 dark:text-[#71717A] font-medium">Courses In Progress</span>
                    <span className="text-sm font-medium text-black dark:text-white">{stats.coursesInProgress}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-[#27272A] h-1 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-black dark:bg-white transition-all duration-300"
                      style={{ width: `${(stats.coursesCompleted / (stats.totalCoursesEnrolled || 1)) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500 dark:text-[#71717A] font-medium">Average Quiz Score</span>
                    <span className="text-sm font-medium text-black dark:text-white">{stats.averageQuizScore}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-[#27272A] h-1 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-black dark:bg-white transition-all duration-300"
                      style={{ width: `${stats.averageQuizScore}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500 dark:text-[#71717A] font-medium">Certificates Earned</span>
                    <span className="text-sm font-medium text-black dark:text-white">{stats.certificatesEarned}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-[#27272A] h-1 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-black dark:bg-white transition-all duration-300"
                      style={{ width: `${(stats.certificatesEarned / (stats.totalCoursesEnrolled || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Favorite Subjects */}
            <div className="border border-gray-200 dark:border-[#27272A] rounded-lg p-8 bg-white dark:bg-[#0E0E13]">
              <h3 className="text-xl font-light text-black dark:text-white mb-6 tracking-tight">
                Favorite Subjects
              </h3>
              <div className="flex flex-wrap gap-3">
                {stats.favoriteSubjects.map((subject, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-100 dark:bg-[#27272A] text-black dark:text-white rounded text-sm font-medium"
                  >
                    {subject}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "achievements" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stats.achievements.map((achievement) => (
              <div 
                key={achievement.id}
                className={`border rounded-lg p-6 transition-all duration-200 ${
                  achievement.unlockedAt 
                    ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20' 
                    : 'border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] opacity-60'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    achievement.unlockedAt
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 dark:bg-[#27272A] text-gray-400 dark:text-[#71717A]'
                  }`}>
                    {getAchievementIcon(achievement.icon)}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-black dark:text-white mb-1">
                      {achievement.title}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-[#A1A1AA] mb-3">
                      {achievement.description}
                    </p>
                    {achievement.progress !== undefined && achievement.target && (
                      <div>
                        <div className="w-full bg-gray-200 dark:bg-[#27272A] h-1 rounded-full overflow-hidden mb-2">
                          <div 
                            className={`h-full transition-all duration-300 ${
                              achievement.unlockedAt ? 'bg-green-500' : 'bg-gray-400 dark:bg-[#52525B]'
                            }`}
                            style={{ width: `${(achievement.progress / achievement.target) * 100}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500 dark:text-[#71717A]">
                          {achievement.progress} / {achievement.target}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "activity" && (
          <div className="space-y-8">
            {/* Learning History */}
            <div className="border border-gray-200 dark:border-[#27272A] rounded-lg p-8 bg-white dark:bg-[#0E0E13]">
              <h3 className="text-xl font-light text-black dark:text-white mb-6 tracking-tight">
                Learning Time (Last 7 Days)
              </h3>
              <div className="space-y-4">
                {stats.learningHistory.map((day, index) => {
                  const date = new Date(day.date);
                  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
                  const isToday = index === stats.learningHistory.length - 1;
                  
                  return (
                    <div key={index} className="flex items-center gap-4">
                      <span className={`text-sm font-medium w-12 ${
                        isToday ? 'text-black dark:text-white' : 'text-gray-500 dark:text-[#71717A]'
                      }`}>
                        {isToday ? 'Today' : dayName}
                      </span>
                      <div className="flex-1">
                        <div className="w-full bg-gray-200 dark:bg-[#27272A] h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-300 ${
                              isToday ? 'bg-black dark:bg-white' : 'bg-gray-400 dark:bg-[#52525B]'
                            }`}
                            style={{ width: `${(day.hoursLearned / 3) * 100}%` }}
                          />
                        </div>
                      </div>
                      <span className="text-sm text-gray-500 dark:text-[#71717A] w-16 text-right font-medium">
                        {formatHours(day.hoursLearned)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Streak Info */}
            <div className="grid grid-cols-2 gap-px bg-gray-200 dark:bg-[#27272A] rounded-lg overflow-hidden">
              <div className="bg-white dark:bg-[#0E0E13] p-8">
                <div className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-2">
                  Current Streak
                </div>
                <div className="text-3xl font-light text-black dark:text-white tracking-tight">
                  {stats.currentStreak} days
                </div>
              </div>
              <div className="bg-white dark:bg-[#0E0E13] p-8">
                <div className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-2">
                  Best Streak
                </div>
                <div className="text-3xl font-light text-black dark:text-white tracking-tight">
                  {stats.longestStreak} days
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}