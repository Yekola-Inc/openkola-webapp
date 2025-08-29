"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Progress } from "@heroui/progress";
import { Chip } from "@heroui/chip";
import { Tabs, Tab } from "@heroui/tabs";
import { RecommendationsSection } from "@/shared/components/recommendations/recommendations-section";

// ========================================
// TYPES
// ========================================

interface EnrolledCourse {
  id: string;
  title: string;
  description: string;
  coverImage?: string;
  thumbnail?: string;
  level: string;
  languageTaught: string;
  creator: {
    firstName?: string;
    lastName?: string;
  };
  enrollmentDate: string;
  progress: {
    completedLessons: number;
    totalLessons: number;
    percentage: number;
    lastAccessed?: string;
  };
}

interface UserStats {
  totalCoursesEnrolled: number;
  coursesCompleted: number;
  coursesInProgress: number;
  totalHoursLearned: number;
  currentStreak: number;
  longestStreak: number;
}

interface Certificate {
  id: string;
  certificateNumber: string;
  issuedAt: string;
  completedAt: string;
  finalScore?: number;
  course: {
    id: string;
    title: string;
    coverImage?: string;
    type: string;
    languageTaught: string;
    level: string;
    instructor: string;
  };
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function DashboardPage() {
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);

      const [coursesResponse, statsResponse, certificatesResponse] = await Promise.all([
        fetch("/api/v1/user/enrolled-courses", { credentials: "include" }),
        fetch("/api/v1/user/stats", { credentials: "include" }),
        fetch("/api/v1/user/certificates", { credentials: "include" })
      ]);

      if (coursesResponse.ok) {
        const coursesData = await coursesResponse.json();
        setEnrolledCourses(coursesData.courses || []);
      }

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setUserStats(statsData);
      }

      if (certificatesResponse.ok) {
        const certificatesData = await certificatesResponse.json();
        setCertificates(certificatesData.certificates || []);
      }
    } catch (error) {
      console.error("Erreur chargement dashboard:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getFilteredCourses = () => {
    switch (activeTab) {
      case "completed":
        return enrolledCourses.filter(course => course.progress.percentage === 100);
      case "in-progress":
        return enrolledCourses.filter(course => course.progress.percentage > 0 && course.progress.percentage < 100);
      case "not-started":
        return enrolledCourses.filter(course => course.progress.percentage === 0);
      default:
        return enrolledCourses;
    }
  };

  const getDifficultyLabel = (level: string) => {
    switch (level) {
      case "BEGINNER": return "Débutant";
      case "INTERMEDIATE": return "Intermédiaire";
      case "ADVANCED": return "Avancé";
      default: return level;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const getProgressColor = (percentage: number) => {
    if (percentage === 0) return "default";
    if (percentage < 50) return "warning";
    if (percentage < 100) return "primary";
    return "success";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin h-8 w-8 border-2 border-black dark:border-white border-t-transparent rounded-full"></div>
          <p className="font-ai-body text-gray-600 dark:text-gray-400">Chargement de votre tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* En-tête - Vercel flat style */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-black dark:bg-white rounded-2xl flex items-center justify-center shadow-lg">
              <Icons.dashboard className="h-7 w-7 text-white dark:text-black" />
            </div>
            <div>
              <h1 className="text-4xl font-medium text-black dark:text-white mb-2">
                Tableau de bord
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Bienvenue {user?.firstName || user?.email} ! Suivez votre progress d'apprentissage.
              </p>
            </div>
          </div>
        </div>

        {/* Statistiques globales - Modern flat cards */}
        {userStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-12">
            <div className="bg-gray-50/50 dark:bg-gray-900/50 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-8 backdrop-blur-xl hover:shadow-lg transition-all duration-200 group">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-blue-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <Icons.bookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-3xl font-medium text-black dark:text-white">
                    {userStats.totalCoursesEnrolled}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 font-medium">
                    Cours inscrits
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50/50 dark:bg-gray-900/50 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-8 backdrop-blur-xl hover:shadow-lg transition-all duration-200 group">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-green-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <Icons.checkCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-3xl font-medium text-black dark:text-white">
                    {userStats.coursesCompleted}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 font-medium">
                    Cours terminés
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50/50 dark:bg-gray-900/50 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-8 backdrop-blur-xl hover:shadow-lg transition-all duration-200 group">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-orange-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <Icons.play className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-3xl font-medium text-black dark:text-white">
                    {userStats.coursesInProgress}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 font-medium">
                    En cours
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50/50 dark:bg-gray-900/50 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-8 backdrop-blur-xl hover:shadow-lg transition-all duration-200 group">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-purple-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <Icons.clock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-3xl font-medium text-black dark:text-white">
                    {userStats.totalHoursLearned}h
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 font-medium">
                    Heures d'apprentissage
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Actions rapides - Modern flat design */}
        <div className="bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-3xl border border-blue-200/30 dark:border-blue-800/30 p-8 mb-12 backdrop-blur-xl">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Icons.rocket className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-medium text-black dark:text-white mb-2">
                  Prêt à apprendre ?
                </h2>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Découvrez de nouveaux cours ou continuez là où vous vous êtes arrêté
                </p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                variant="outline"
                size="lg"
                onClick={() => router.push("/catalog")}
                className="px-8 py-4 rounded-xl border-2 hover:shadow-lg transition-all duration-200"
                icon={<Icons.search className="w-4 h-4" />}
              >
                Parcourir les cours
              </Button>
              {enrolledCourses.length > 0 && (
                <Button
                  size="lg"
                  onClick={() => {
                    const inProgressCourse = enrolledCourses.find(c => c.progress.percentage > 0 && c.progress.percentage < 100);
                    if (inProgressCourse) {
                      router.push(`/learn/courses/${inProgressCourse.id}`);
                    } else {
                      router.push(`/learn/courses/${enrolledCourses[0].id}`);
                    }
                  }}
                  className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0 px-8 py-4 rounded-xl hover:shadow-lg transition-all duration-200"
                  icon={<Icons.play className="w-4 h-4" />}
                >
                  Continuer l'apprentissage
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Recommandations personnalisées */}
        {enrolledCourses.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center">
                <Icons.sparkles className="h-5 w-5 text-white dark:text-black" />
              </div>
              <div>
                <h2 className="text-2xl font-medium text-black dark:text-white">
                  Recommandé pour vous
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Basé sur vos cours suivis et vos préférences
                </p>
              </div>
            </div>
            <RecommendationsSection
              title=""
              subtitle=""
              limit={4}
              showEnrollButton={true}
            />
          </div>
        )}

        {/* Mes cours - Modern flat design */}
        <div className="bg-gray-50/50 dark:bg-gray-900/50 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 backdrop-blur-xl">
          <div className="p-8 pb-6 border-b border-gray-200/50 dark:border-gray-800/50">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center">
                <Icons.book className="h-5 w-5 text-white dark:text-black" />
              </div>
              <h2 className="text-2xl font-medium text-black dark:text-white">
                Mes cours
              </h2>
            </div>
          </div>
          <div className="p-8 pt-6">
            {enrolledCourses.length > 0 ? (
              <>
                <Tabs 
                  selectedKey={activeTab} 
                  onSelectionChange={(key) => setActiveTab(key as string)}
                  className="w-full mb-6"
                >
                  <Tab key="all" title={`Tous (${enrolledCourses.length})`} />
                  <Tab key="in-progress" title={`En cours (${enrolledCourses.filter(c => c.progress.percentage > 0 && c.progress.percentage < 100).length})`} />
                  <Tab key="completed" title={`Terminés (${enrolledCourses.filter(c => c.progress.percentage === 100).length})`} />
                  <Tab key="not-started" title={`Pas commencé (${enrolledCourses.filter(c => c.progress.percentage === 0).length})`} />
                  <Tab key="certificates" title={`Certificats (${certificates.length})`} />
                </Tabs>

                {activeTab === "certificates" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {certificates.map((cert) => (
                      <Card
                        key={cert.id}
                        isPressable
                        onPress={() => router.push(`/certificate/${cert.id}`)}
                        className="border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all group"
                      >
                        <div className="aspect-video bg-gradient-to-br from-ai/10 to-ai/20 relative overflow-hidden flex items-center justify-center">
                          <Icons.award className="w-16 h-16 text-ai" />
                          <div className="absolute top-3 right-3">
                            <Chip
                              size="sm"
                              color="warning"
                              variant="flat"
                              className="bg-white/90"
                            >
                              Certificat
                            </Chip>
                          </div>
                        </div>
                        
                        <CardBody className="p-4">
                          <h3 className="font-ai-title font-semibold text-black dark:text-white line-clamp-2 mb-2">
                            {cert.course.title}
                          </h3>
                          
                          <div className="flex items-center gap-2 mb-3">
                            <Chip size="sm" variant="flat">
                              {getDifficultyLabel(cert.course.level)}
                            </Chip>
                            <Chip size="sm" variant="flat">
                              {cert.course.languageTaught}
                            </Chip>
                          </div>

                          {cert.finalScore && (
                            <div className="mb-3">
                              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                                <span>Score final</span>
                                <span className="font-semibold text-ai">{Math.round(cert.finalScore)}%</span>
                              </div>
                            </div>
                          )}

                          <div className="text-xs text-gray-500 dark:text-gray-500">
                            <p>Terminé le {formatDate(cert.completedAt)}</p>
                            <p>N° {cert.certificateNumber}</p>
                          </div>
                        </CardBody>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {getFilteredCourses().map((course) => (
                    <Card
                      key={course.id}
                      isPressable
                      onPress={() => router.push(`/learn/courses/${course.id}`)}
                      className="border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all group"
                    >
                      <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 relative overflow-hidden">
                        {course.coverImage || course.thumbnail ? (
                          <img
                            src={course.coverImage || course.thumbnail}
                            alt={course.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <Icons.bookOpen className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                        
                        <div className="absolute top-3 right-3">
                          <Chip
                            size="sm"
                            color={getProgressColor(course.progress.percentage)}
                            variant="flat"
                            className="bg-white/90"
                          >
                            {course.progress.percentage === 100 ? "Terminé" : 
                             course.progress.percentage > 0 ? "En cours" : "Pas commencé"}
                          </Chip>
                        </div>
                      </div>
                      
                      <CardBody className="p-4">
                        <h3 className="font-ai-title font-semibold text-black dark:text-white line-clamp-1 mb-2">
                          {course.title}
                        </h3>
                        
                        <div className="flex items-center gap-2 mb-3">
                          <Chip size="sm" variant="flat">
                            {getDifficultyLabel(course.level)}
                          </Chip>
                          <Chip size="sm" variant="flat">
                            {course.languageTaught}
                          </Chip>
                        </div>

                        <div className="mb-3">
                          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                            <span>Progression</span>
                            <span>{course.progress.percentage}%</span>
                          </div>
                          <Progress 
                            value={course.progress.percentage}
                            color={getProgressColor(course.progress.percentage)}
                            size="sm"
                            className="w-full"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            {course.progress.completedLessons} / {course.progress.totalLessons} lessons
                          </p>
                        </div>

                        <div className="text-xs text-gray-500 dark:text-gray-500">
                          <p>Inscrit le {formatDate(course.enrollmentDate)}</p>
                          {course.progress.lastAccessed && (
                            <p>Dernier accès : {formatDate(course.progress.lastAccessed)}</p>
                          )}
                        </div>
                      </CardBody>
                    </Card>
                    ))}
                  </div>
                )}

                {/* Message vide pour certificats */}
                {activeTab === "certificates" && certificates.length === 0 && (
                  <div className="text-center py-12">
                    <Icons.award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-ai-title font-semibold text-black dark:text-white mb-2">
                      Aucun certificat disponible
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 font-ai-body mb-6">
                      Terminez vos cours pour obtenir des certificats de réussite
                    </p>
                  </div>
                )}

                {/* Message vide pour cours */}
                {activeTab !== "certificates" && getFilteredCourses().length === 0 && activeTab !== "all" && (
                  <div className="text-center py-12">
                    <Icons.bookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-ai-title font-semibold text-black dark:text-white mb-2">
                      Aucun cours dans cette catégorie
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 font-ai-body">
                      Continuez votre apprentissage pour voir vos cours ici
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <Icons.bookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-ai-title font-semibold text-black dark:text-white mb-2">
                  Aucun cours inscrit
                </h3>
                <p className="text-gray-600 dark:text-gray-400 font-ai-body mb-6">
                  Commencez votre voyage d'apprentissage en explorant notre catalogue de cours
                </p>
                <Button
                  variant="primary"
                  onClick={() => router.push("/catalog")}
                  startContent={<Icons.search className="w-4 h-4" />}
                >
                  Découvrir les cours
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}