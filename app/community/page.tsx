"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Tabs, Tab } from "@heroui/tabs";
import { DiscussionForum } from "@/shared/components/social/discussion-forum";
import { ProgressShareModal } from "@/shared/components/social/progress-share-modal";
import { Avatar } from "@heroui/avatar";
import { Chip } from "@heroui/chip";
import { Progress } from "@heroui/progress";

// ========================================
// TYPES
// ========================================

interface CommunityStats {
  totalMembers: number;
  activeToday: number;
  postsThisWeek: number;
  coursesCompleted: number;
}

interface TopLearner {
  id: string;
  name: string;
  avatar?: string;
  level: string;
  streak: number;
  coursesCompleted: number;
  points: number;
}

interface RecentActivity {
  id: string;
  type: "completion" | "milestone" | "post" | "help";
  user: {
    name: string;
    avatar?: string;
  };
  content: string;
  timestamp: string;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState("forum");
  const [showShareModal, setShowShareModal] = useState(false);
  const [communityStats, setCommunityStats] = useState<CommunityStats | null>(null);
  const [topLearners, setTopLearners] = useState<TopLearner[]>([]);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [userProgress, setUserProgress] = useState<any>(null);

  const { user } = useAuth();

  // ========================================
  // DONNÉES SIMULÉES
  // ========================================

  const mockStats: CommunityStats = {
    totalMembers: 1247,
    activeToday: 89,
    postsThisWeek: 156,
    coursesCompleted: 523
  };

  const mockTopLearners: TopLearner[] = [
    {
      id: "1",
      name: "Anna Chen",
      avatar: "",
      level: "Expert",
      streak: 45,
      coursesCompleted: 12,
      points: 2840
    },
    {
      id: "2", 
      name: "Marco Silva",
      avatar: "",
      level: "Avancé",
      streak: 32,
      coursesCompleted: 8,
      points: 2156
    },
    {
      id: "3",
      name: "Sarah Johnson",
      avatar: "",
      level: "Intermédiaire",
      streak: 28,
      coursesCompleted: 6,
      points: 1892
    }
  ];

  const mockActivities: RecentActivity[] = [
    {
      id: "1",
      type: "completion",
      user: { name: "Julie Moreau", avatar: "" },
      content: "a terminé le cours 'Japonais Débutant' et obtenu son certificat 🎉",
      timestamp: "2024-01-15T14:30:00Z"
    },
    {
      id: "2",
      type: "milestone",
      user: { name: "David Kim", avatar: "" },
      content: "a atteint une série de 30 jours d'apprentissage consécutifs 🔥",
      timestamp: "2024-01-15T13:15:00Z"
    },
    {
      id: "3",
      type: "help",
      user: { name: "Elena Rodriguez", avatar: "" },
      content: "a aidé un autre apprenant dans le forum Espagnol",
      timestamp: "2024-01-15T12:00:00Z"
    },
    {
      id: "4",
      type: "post",
      user: { name: "Ahmed Hassan", avatar: "" },
      content: "a créé un nouveau post sur les techniques de mémorisation",
      timestamp: "2024-01-15T10:45:00Z"
    }
  ];

  const mockUserProgress = {
    courseName: "Mandarin Intermédiaire",
    progress: 75,
    completedLessons: 18,
    totalLessons: 24,
    currentStreak: 12,
    certificateEarned: false
  };

  useEffect(() => {
    // Simulation du chargement des données
    setTimeout(() => {
      setCommunityStats(mockStats);
      setTopLearners(mockTopLearners);
      setRecentActivities(mockActivities);
      setUserProgress(mockUserProgress);
    }, 1000);
  }, []);

  // ========================================
  // FORMATAGE
  // ========================================

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 60) return `${diffInMinutes}min`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h`;
    return `${Math.floor(diffInMinutes / 1440)}j`;
  };

  const getActivityIcon = (type: RecentActivity["type"]) => {
    switch (type) {
      case "completion":
        return <Icons.award className="w-4 h-4 text-yellow-600" />;
      case "milestone":
        return <Icons.target className="w-4 h-4 text-blue-600" />;
      case "help":
        return <Icons.users className="w-4 h-4 text-green-600" />;
      case "post":
        return <Icons.message className="w-4 h-4 text-purple-600" />;
      default:
        return <Icons.info className="w-4 h-4 text-gray-600" />;
    }
  };

  // ========================================
  // RENDU PRINCIPAL
  // ========================================

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-ai-title font-bold text-black dark:text-white mb-2">
            Communauté OpenKola
          </h1>
          <p className="text-gray-600 dark:text-gray-400 font-ai-body">
            Connectez-vous avec d'autres apprenants, partagez vos expériences et progressez ensemble
          </p>
        </div>

        {/* Statistiques de la communauté */}
        {communityStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="border border-gray-200 dark:border-gray-800">
              <CardBody className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Icons.users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
                  {communityStats.totalMembers.toLocaleString()}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                  Membres
                </p>
              </CardBody>
            </Card>

            <Card className="border border-gray-200 dark:border-gray-800">
              <CardBody className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Icons.activity className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
                  {communityStats.activeToday}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                  Actifs aujourd'hui
                </p>
              </CardBody>
            </Card>

            <Card className="border border-gray-200 dark:border-gray-800">
              <CardBody className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Icons.message className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
                  {communityStats.postsThisWeek}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                  Posts cette semaine
                </p>
              </CardBody>
            </Card>

            <Card className="border border-gray-200 dark:border-gray-800">
              <CardBody className="p-6 text-center">
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Icons.award className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
                  {communityStats.coursesCompleted}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                  Cours terminés
                </p>
              </CardBody>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contenu principal */}
          <div className="lg:col-span-2">
            <Tabs 
              selectedKey={activeTab} 
              onSelectionChange={(key) => setActiveTab(key as string)}
              className="w-full mb-6"
            >
              <Tab key="forum" title="Forum" />
              <Tab key="achievements" title="Réussites" />
              <Tab key="events" title="Événements" />
            </Tabs>

            {activeTab === "forum" && (
              <DiscussionForum type="general" allowPosting={!!user} />
            )}

            {activeTab === "achievements" && (
              <div className="space-y-6">
                <Card className="border border-gray-200 dark:border-gray-800">
                  <CardHeader className="pb-3">
                    <h3 className="text-xl font-ai-title font-semibold text-black dark:text-white">
                      Partagez vos réussites
                    </h3>
                  </CardHeader>
                  <CardBody>
                    {userProgress ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-ai-title font-semibold text-black dark:text-white">
                              {userProgress.courseName}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {userProgress.completedLessons}/{userProgress.totalLessons} leçons • {userProgress.progress}% terminé
                            </p>
                          </div>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setShowShareModal(true)}
                            startContent={<Icons.share className="w-4 h-4" />}
                          >
                            Partager
                          </Button>
                        </div>
                        <Progress
                          value={userProgress.progress}
                          className="w-full"
                          size="sm"
                        />
                      </div>
                    ) : (
                      <p className="text-gray-600 dark:text-gray-400">
                        Inscrivez-vous à un cours pour partager vos progrès !
                      </p>
                    )}
                  </CardBody>
                </Card>

                {/* Réussites de la communauté */}
                <Card className="border border-gray-200 dark:border-gray-800">
                  <CardHeader className="pb-3">
                    <h3 className="text-xl font-ai-title font-semibold text-black dark:text-white">
                      Réussites récentes
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <div className="space-y-4">
                      {recentActivities.slice(0, 5).map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                            {getActivityIcon(activity.type)}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                              <span className="font-medium">{activity.user.name}</span> {activity.content}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                              il y a {formatDate(activity.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardBody>
                </Card>
              </div>
            )}

            {activeTab === "events" && (
              <Card className="border border-gray-200 dark:border-gray-800">
                <CardBody className="p-12 text-center">
                  <Icons.calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-ai-title font-semibold text-black dark:text-white mb-2">
                    Événements à venir
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Les événements communautaires seront bientôt disponibles !
                  </p>
                  <Button variant="outline">
                    Me notifier
                  </Button>
                </CardBody>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Top apprenants */}
            <Card className="border border-gray-200 dark:border-gray-800">
              <CardHeader className="pb-3">
                <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                  Top apprenants
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  {topLearners.map((learner, index) => (
                    <div key={learner.id} className="flex items-center gap-3">
                      <div className="flex-shrink-0 relative">
                        <Avatar
                          name={learner.name}
                          size="md"
                        />
                        {index < 3 && (
                          <div className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            index === 0 ? 'bg-yellow-400 text-yellow-900' :
                            index === 1 ? 'bg-gray-300 text-gray-800' :
                            'bg-orange-400 text-orange-900'
                          }`}>
                            {index + 1}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-ai-body font-semibold text-sm text-black dark:text-white truncate">
                          {learner.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Chip size="sm" variant="flat" color="primary">
                            {learner.level}
                          </Chip>
                          <span className="text-xs text-gray-600 dark:text-gray-400">
                            🔥 {learner.streak}j
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-ai-title font-bold text-ai">
                          {learner.points}
                        </div>
                        <div className="text-xs text-gray-500">
                          points
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>

            {/* Activité récente */}
            <Card className="border border-gray-200 dark:border-gray-800">
              <CardHeader className="pb-3">
                <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                  Activité récente
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-3">
                  {recentActivities.slice(0, 3).map((activity) => (
                    <div key={activity.id} className="text-sm">
                      <div className="flex items-start gap-2">
                        {getActivityIcon(activity.type)}
                        <div className="flex-1">
                          <p className="text-gray-700 dark:text-gray-300">
                            <span className="font-medium">{activity.user.name}</span> {activity.content}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatDate(activity.timestamp)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>

            {/* Liens rapides */}
            <Card className="border border-gray-200 dark:border-gray-800">
              <CardHeader className="pb-3">
                <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                  Liens utiles
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start"
                    startContent={<Icons.help className="w-4 h-4" />}
                  >
                    Centre d'aide
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start"
                    startContent={<Icons.message className="w-4 h-4" />}
                  >
                    Contacter le support
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start"
                    startContent={<Icons.settings className="w-4 h-4" />}
                  >
                    Paramètres communauté
                  </Button>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>

      {/* Modal de partage */}
      {showShareModal && userProgress && (
        <ProgressShareModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          progressData={userProgress}
        />
      )}
    </div>
  );
}