"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardBody } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Progress } from "@heroui/progress";
import { Chip } from "@heroui/chip";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { QuizPlayer } from "@/shared/components/quiz/quiz-player";
import { InteractiveContent } from "@/shared/components/interactive/interactive-content";

// ========================================
// TYPES
// ========================================

interface Course {
  id: string;
  title: string;
  description: string;
  modules: Module[];
}

interface Module {
  id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  title: string;
  description?: string;
  content?: string;
  type: "TEXT" | "VIDEO" | "AUDIO" | "QUIZ" | "INTERACTIVE";
  videoUrl?: string;
  audioUrl?: string;
  duration?: number;
  order: number;
}

interface UserProgress {
  courseId: string;
  moduleId: string;
  lessonId: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  progressPercentage: number;
  completedAt?: string;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function ModernLearnCoursePage() {
  const [course, setCourse] = useState<Course | null>(null);
  const [currentModule, setCurrentModule] = useState<Module | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMarkingComplete, setIsMarkingComplete] = useState(false);
  const [canGenerateCertificate, setCanGenerateCertificate] = useState(false);
  const [isGeneratingCertificate, setIsGeneratingCertificate] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState("");
  
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId as string;

  useEffect(() => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    if (courseId) {
      loadCourseAndProgress();
    }
  }, [user, courseId]);

  const loadCourseAndProgress = async () => {
    try {
      setIsLoading(true);

      const [courseResponse, progressResponse] = await Promise.all([
        fetch(`/api/v1/learn/courses/${courseId}`, {
          credentials: "include"
        }),
        fetch(`/api/v1/learn/courses/${courseId}/progress`, {
          credentials: "include"
        })
      ]);

      if (!courseResponse.ok) {
        throw new Error("Erreur lors du chargement du cours");
      }

      const courseData = await courseResponse.json();
      setCourse(courseData);

      if (progressResponse.ok) {
        const progressData = await progressResponse.json();
        setUserProgress(progressData);
        checkCertificateEligibility(courseData, progressData);

        if (progressData.lessonId) {
          loadLesson(progressData.moduleId, progressData.lessonId);
        } else if (courseData.modules.length > 0 && courseData.modules[0].lessons.length > 0) {
          const firstModule = courseData.modules[0];
          const firstLesson = firstModule.lessons[0];
          loadLesson(firstModule.id, firstLesson.id);
        }
      }
    } catch (error: any) {
      console.error("Erreur:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadLesson = async (moduleId: string, lessonId: string) => {
    try {
      const response = await fetch(`/api/v1/learn/lessons/${lessonId}`, {
        credentials: "include"
      });

      if (!response.ok) {
        throw new Error("Erreur lors du chargement de la lesson");
      }

      const lessonData = await response.json();
      setCurrentLesson(lessonData);

      const module = course?.modules.find(m => m.id === moduleId);
      if (module) {
        setCurrentModule(module);
      }

      await updateProgress(lessonId, "IN_PROGRESS", 0);
    } catch (error: any) {
      console.error("Erreur chargement lesson:", error);
    }
  };

  const checkCertificateEligibility = (courseData: Course, progressData: any) => {
    if (!courseData || !progressData) return;
    setCanGenerateCertificate(progressData.progressPercentage === 100);
  };

  const generateCertificate = async () => {
    try {
      setIsGeneratingCertificate(true);
      
      const response = await fetch(`/api/v1/courses/${courseId}/certificate`, {
        method: "POST",
        credentials: "include"
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de la génération du certificat");
      }

      const data = await response.json();
      router.push(`/certificate/${data.certificate.id}`);
    } catch (error: any) {
      console.error("Erreur génération certificat:", error);
      alert(error.message);
    } finally {
      setIsGeneratingCertificate(false);
    }
  };

  const updateProgress = async (lessonId: string, status: string, percentage: number) => {
    try {
      const response = await fetch(`/api/v1/learn/lessons/${lessonId}/progress`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status, progressPercentage: percentage }),
        credentials: "include"
      });

      if (response.ok) {
        const progressData = await response.json();
        setUserProgress(progressData);
      }
    } catch (error) {
      console.error("Erreur mise à jour progress:", error);
    }
  };

  const markLessonComplete = async () => {
    if (!currentLesson) return;

    try {
      setIsMarkingComplete(true);
      await updateProgress(currentLesson.id, "COMPLETED", 100);
      navigateToNextLesson();
    } finally {
      setIsMarkingComplete(false);
    }
  };

  const navigateToNextLesson = () => {
    if (!course || !currentModule || !currentLesson) return;

    const currentLessonIndex = currentModule.lessons.findIndex(l => l.id === currentLesson.id);
    
    if (currentLessonIndex < currentModule.lessons.length - 1) {
      const nextLesson = currentModule.lessons[currentLessonIndex + 1];
      loadLesson(currentModule.id, nextLesson.id);
    } else {
      const currentModuleIndex = course.modules.findIndex(m => m.id === currentModule.id);
      if (currentModuleIndex < course.modules.length - 1) {
        const nextModule = course.modules[currentModuleIndex + 1];
        if (nextModule.lessons.length > 0) {
          loadLesson(nextModule.id, nextModule.lessons[0].id);
        }
      }
    }
  };

  const navigateToPreviousLesson = () => {
    if (!course || !currentModule || !currentLesson) return;

    const currentLessonIndex = currentModule.lessons.findIndex(l => l.id === currentLesson.id);
    
    if (currentLessonIndex > 0) {
      const previousLesson = currentModule.lessons[currentLessonIndex - 1];
      loadLesson(currentModule.id, previousLesson.id);
    } else {
      const currentModuleIndex = course.modules.findIndex(m => m.id === currentModule.id);
      if (currentModuleIndex > 0) {
        const previousModule = course.modules[currentModuleIndex - 1];
        if (previousModule.lessons.length > 0) {
          const lastLesson = previousModule.lessons[previousModule.lessons.length - 1];
          loadLesson(previousModule.id, lastLesson.id);
        }
      }
    }
  };

  const calculateOverallProgress = () => {
    if (!course) return 0;
    // TODO: Calculer basé sur les lessons complétées
    return userProgress?.progressPercentage || 0;
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    if (!isFullscreen) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const renderContent = () => {
    if (!currentLesson) return null;

    const contentCard = (
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden">
        {/* Header de la lesson */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Chip size="sm" className="bg-white/20 text-white">
                  {currentLesson.type === "VIDEO" && "🎥 Vidéo"}
                  {currentLesson.type === "AUDIO" && "🎧 Audio"}
                  {currentLesson.type === "TEXT" && "📖 Lecture"}
                  {currentLesson.type === "QUIZ" && "🎯 Quiz"}
                  {currentLesson.type === "INTERACTIVE" && "🎮 Interactif"}
                </Chip>
                {currentLesson.duration && (
                  <Chip size="sm" className="bg-white/20 text-white">
                    {Math.floor(currentLesson.duration / 60)}:{(currentLesson.duration % 60).toString().padStart(2, '0')}
                  </Chip>
                )}
              </div>
              <h1 className="text-2xl font-bold mb-2">{currentLesson.title}</h1>
              {currentLesson.description && (
                <p className="text-blue-100 opacity-90">{currentLesson.description}</p>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowNotes(!showNotes)}
                className="text-white hover:bg-white/10"
              >
                <Icons.fileText className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleFullscreen}
                className="text-white hover:bg-white/10"
              >
                <Icons.maximize className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Contenu de la lesson */}
        <div className="p-8">
          {renderLessonContent()}
        </div>

        {/* Actions de la lesson */}
        <div className="border-t border-gray-200 dark:border-gray-700 px-8 py-6 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={navigateToPreviousLesson}
              startContent={<Icons.chevronLeft className="w-4 h-4" />}
              className="hover:bg-white dark:hover:bg-gray-700"
            >
              Précédent
            </Button>

            {userProgress?.status !== "COMPLETED" && (
              <Button
                variant="primary"
                onClick={markLessonComplete}
                isLoading={isMarkingComplete}
                startContent={!isMarkingComplete && <Icons.checkCircle className="w-4 h-4" />}
                size="lg"
                className="px-8"
              >
                Mark comme terminé
              </Button>
            )}

            <Button
              variant="ghost"
              onClick={navigateToNextLesson}
              endContent={<Icons.chevronRight className="w-4 h-4" />}
              className="hover:bg-white dark:hover:bg-gray-700"
            >
              Suivant
            </Button>
          </div>
        </div>
      </div>
    );

    return contentCard;
  };

  const renderLessonContent = () => {
    if (!currentLesson) return null;

    switch (currentLesson.type) {
      case "TEXT":
        return (
          <div className="prose prose-lg dark:prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {currentLesson.content || ""}
            </ReactMarkdown>
          </div>
        );

      case "VIDEO":
        return (
          <div className="space-y-6">
            <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-lg">
              {currentLesson.videoUrl ? (
                <video
                  controls
                  className="w-full h-full"
                  src={currentLesson.videoUrl}
                  poster="/api/v1/placeholder/800/450"
                  preload="metadata"
                >
                  Votre navigateur ne supporte pas la lecture vidéo.
                </video>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <Icons.video className="w-20 h-20 mb-4" />
                  <p className="text-xl font-medium">Vidéo non disponible</p>
                  <p className="text-sm">La vidéo sera bientôt mise en ligne</p>
                </div>
              )}
            </div>

            {/* Contrôles avancés */}
            {currentLesson.videoUrl && (
              <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <div className="flex items-center gap-4">
                  <Button size="sm" variant="ghost">
                    <Icons.skipBack className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Icons.skipForward className="w-4 h-4" />
                  </Button>
                  <select 
                    value={playbackSpeed}
                    onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                    className="text-sm bg-transparent border border-gray-300 rounded px-2 py-1"
                  >
                    <option value={0.5}>0.5x</option>
                    <option value={0.75}>0.75x</option>
                    <option value={1}>1x</option>
                    <option value={1.25}>1.25x</option>
                    <option value={1.5}>1.5x</option>
                    <option value={2}>2x</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost">
                    <Icons.download className="w-4 h-4" />
                    Télécharger
                  </Button>
                </div>
              </div>
            )}
          </div>
        );

      case "AUDIO":
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-2xl p-8">
              <div className="flex items-center justify-center mb-8">
                <div className="relative">
                  <div className="w-32 h-32 bg-white dark:bg-gray-800 rounded-full shadow-2xl flex items-center justify-center">
                    <Icons.music className="w-16 h-16 text-purple-600" />
                  </div>
                  <div className="absolute -inset-4 bg-purple-400 rounded-full opacity-20 animate-pulse"></div>
                </div>
              </div>
              
              {currentLesson.audioUrl ? (
                <audio
                  controls
                  className="w-full"
                  src={currentLesson.audioUrl}
                  preload="metadata"
                >
                  Votre navigateur ne supporte pas la lecture audio.
                </audio>
              ) : (
                <div className="text-center text-gray-600 dark:text-gray-400">
                  <p className="text-lg font-medium mb-2">Audio non disponible</p>
                  <p className="text-sm">L'enregistrement sera bientôt disponible</p>
                </div>
              )}
            </div>
            
            {/* Conseils d'écoute */}
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/40 rounded-full flex items-center justify-center flex-shrink-0">
                  <Icons.lightBulb className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-amber-900 dark:text-amber-100 mb-2">💡 Conseils d'écoute</h4>
                  <ul className="text-sm text-amber-800 dark:text-amber-200 space-y-1">
                    <li>• Écoutez plusieurs fois pour bien mémoriser</li>
                    <li>• Répétez à haute voix pour améliorer la prononciation</li>
                    <li>• Prenez des notes sur les mots difficiles</li>
                    <li>• Utilisez un casque pour une meilleure qualité</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      case "QUIZ":
        return (
          <QuizPlayer 
            lessonId={currentLesson.id}
            onComplete={(passed, score) => {
              if (passed) {
                markLessonComplete();
              }
            }}
          />
        );

      case "INTERACTIVE":
        try {
          const interactiveData = JSON.parse(currentLesson.content || "{}");
          return (
            <InteractiveContent
              type={interactiveData.type || "FLASHCARDS"}
              content={interactiveData}
              onComplete={(score) => {
                if (score >= 70) {
                  markLessonComplete();
                }
              }}
            />
          );
        } catch {
          return (
            <div className="p-12 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
              <Icons.alertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl font-medium text-gray-600 dark:text-gray-400 mb-2">
                Contenu interactif invalide
              </p>
              <p className="text-gray-500">
                Le contenu de cette lesson ne peut pas être affiché correctement.
              </p>
            </div>
          );
        }

      default:
        return null;
    }
  };

  const renderSidebar = () => (
    <div className={`${isSidebarOpen ? 'w-96' : 'w-0'} transition-all duration-300 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 overflow-hidden shadow-lg`}>
      {/* Header du cours */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-800 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white truncate">
            {course?.title}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsSidebarOpen(false)}
          >
            <Icons.chevronLeft className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="space-y-3">
          <Progress 
            value={calculateOverallProgress()} 
            className="h-2"
            color="primary"
          />
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              Progression
            </span>
            <span className="font-semibold text-gray-900 dark:text-white">
              {calculateOverallProgress()}%
            </span>
          </div>
        </div>
      </div>

      {/* Liste des modules et lessons */}
      <div className="overflow-y-auto h-[calc(100vh-200px)]">
        {course?.modules.map((module, moduleIndex) => (
          <div key={module.id} className="border-b border-gray-100 dark:border-gray-800">
            {/* En-tête du module */}
            <div className="p-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-blue-600">{moduleIndex + 1}</span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                    {module.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {module.lessons.length} lesson{module.lessons.length > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Liste des lessons */}
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {module.lessons.map((lesson, lessonIndex) => {
                const isActive = currentLesson?.id === lesson.id;
                const isCompleted = userProgress?.status === "COMPLETED" && userProgress.lessonId === lesson.id;
                
                return (
                  <button
                    key={lesson.id}
                    onClick={() => loadLesson(module.id, lesson.id)}
                    className={`w-full p-4 text-left hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors ${
                      isActive ? 'bg-blue-100 dark:bg-blue-900/20 border-r-4 border-blue-600' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        {isCompleted ? (
                          <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                            <Icons.check className="w-3 h-3 text-green-600" />
                          </div>
                        ) : isActive ? (
                          <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                            <Icons.play className="w-3 h-3 text-blue-600" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                            <span className="text-xs text-gray-500">{lessonIndex + 1}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-sm font-medium truncate ${
                            isActive 
                              ? 'text-blue-900 dark:text-blue-100' 
                              : 'text-gray-900 dark:text-white'
                          }`}>
                            {lesson.title}
                          </span>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {lesson.type === "VIDEO" && <Icons.video className="w-3 h-3 text-gray-400" />}
                            {lesson.type === "AUDIO" && <Icons.music className="w-3 h-3 text-gray-400" />}
                            {lesson.type === "TEXT" && <Icons.fileText className="w-3 h-3 text-gray-400" />}
                            {lesson.type === "QUIZ" && <Icons.target className="w-3 h-3 text-gray-400" />}
                            {lesson.type === "INTERACTIVE" && <Icons.zap className="w-3 h-3 text-gray-400" />}
                          </div>
                        </div>
                        {lesson.duration && (
                          <span className="text-xs text-gray-500">
                            {Math.floor(lesson.duration / 60)}:{(lesson.duration % 60).toString().padStart(2, '0')}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderNotesPanel = () => (
    showNotes && (
      <div className="w-80 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-lg">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 dark:text-white">📝 Mes notes</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowNotes(false)}
            >
              <Icons.close className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="p-4">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Prenez des notes pendant la lesson..."
            className="w-full h-96 p-3 border border-gray-200 dark:border-gray-700 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
          />
          <Button variant="primary" size="sm" className="w-full mt-3">
            <Icons.save className="w-4 h-4 mr-2" />
            Save
          </Button>
        </div>
      </div>
    )
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin animation-delay-150"></div>
          </div>
          <div className="text-center">
            <p className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">
              🎓 Chargement du cours moderne...
            </p>
            <p className="text-gray-500 dark:text-gray-400">
              ✨ Préparation de votre nouvelle expérience d'apprentissage
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <Icons.alertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-600 mb-2">Cours non trouvé</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Le cours demandé n'existe pas ou vous n'y avez pas accès.
          </p>
          <Button variant="primary" onClick={() => router.push("/catalog")}>
            Retour au catalogue
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar moderne */}
        {renderSidebar()}
        
        {/* Zone de contenu principal */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header épuré et moderne */}
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-800/50 px-6 py-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {!isSidebarOpen && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsSidebarOpen(true)}
                    className="hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <Icons.menu className="w-5 h-5" />
                  </Button>
                )}
                
                {currentModule && currentLesson && (
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Chip size="sm" variant="flat" color="primary">
                        Module {currentModule.order + 1}
                      </Chip>
                      <span className="text-sm text-gray-500">•</span>
                      <Chip size="sm" variant="flat">
                        Leçon {currentLesson.order + 1}
                      </Chip>
                    </div>
                    <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {currentLesson.title}
                    </h1>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm">
                  <Icons.bookmark className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Icons.share className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push("/dashboard")}
                >
                  <Icons.home className="w-4 h-4" />
                  Dashboard
                </Button>
              </div>
            </div>
          </div>

          {/* Zone de contenu avec scroll personnalisé */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="max-w-5xl mx-auto p-6">
              {renderContent()}
              
              {/* Section certificat moderne */}
              {canGenerateCertificate && (
                <div className="mt-8">
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 p-1">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 text-center">
                      <div className="flex flex-col items-center gap-6">
                        <div className="relative">
                          <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                            <Icons.award className="w-10 h-10 text-white" />
                          </div>
                          <div className="absolute -inset-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full opacity-20 animate-pulse"></div>
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            🎉 Félicitations !
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
                            Vous avez terminé toutes les lessons de ce cours avec succès. 
                            Il est temps de célébrer votre accomplissement !
                          </p>
                          <Button
                            variant="primary"
                            onClick={generateCertificate}
                            isLoading={isGeneratingCertificate}
                            size="lg"
                            className="px-8 py-3 text-lg"
                          >
                            {!isGeneratingCertificate && <Icons.download className="w-5 h-5 mr-2" />}
                            Générer mon certificat
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Panel de notes */}
        {renderNotesPanel()}
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #475569;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }
      `}</style>
    </div>
  );
}