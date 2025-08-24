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

export default function LearnCoursePage() {
  const [course, setCourse] = useState<Course | null>(null);
  const [currentModule, setCurrentModule] = useState<Module | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMarkingComplete, setIsMarkingComplete] = useState(false);
  const [canGenerateCertificate, setCanGenerateCertificate] = useState(false);
  const [isGeneratingCertificate, setIsGeneratingCertificate] = useState(false);
  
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

      // Charger le cours et la progression
      const [courseResponse, progressResponse] = await Promise.all([
        fetch(`/api/learn/courses/${courseId}`, {
          credentials: "include"
        }),
        fetch(`/api/learn/courses/${courseId}/progress`, {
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

        // Vérifier l'éligibilité au certificat
        checkCertificateEligibility(courseData, progressData);

        // Charger la leçon actuelle basée sur la progression
        if (progressData.lessonId) {
          loadLesson(progressData.moduleId, progressData.lessonId);
        } else if (courseData.modules.length > 0 && courseData.modules[0].lessons.length > 0) {
          // Charger la première leçon si pas de progression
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
      const response = await fetch(`/api/learn/lessons/${lessonId}`, {
        credentials: "include"
      });

      if (!response.ok) {
        throw new Error("Erreur lors du chargement de la leçon");
      }

      const lessonData = await response.json();
      setCurrentLesson(lessonData);

      // Trouver et définir le module actuel
      const module = course?.modules.find(m => m.id === moduleId);
      if (module) {
        setCurrentModule(module);
      }

      // Marquer la leçon comme commencée
      await updateProgress(lessonId, "IN_PROGRESS", 0);
    } catch (error: any) {
      console.error("Erreur chargement leçon:", error);
    }
  };

  const checkCertificateEligibility = (courseData: Course, progressData: any) => {
    if (!courseData || !progressData) return;
    
    // Compter le total de leçons
    const totalLessons = courseData.modules.reduce(
      (total, module) => total + module.lessons.length, 
      0
    );
    
    // Vérifier si toutes les leçons sont terminées
    setCanGenerateCertificate(progressData.progressPercentage === 100);
  };

  const generateCertificate = async () => {
    try {
      setIsGeneratingCertificate(true);
      
      const response = await fetch(`/api/courses/${courseId}/certificate`, {
        method: "POST",
        credentials: "include"
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de la génération du certificat");
      }

      const data = await response.json();
      
      // Rediriger vers la page du certificat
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
      const response = await fetch(`/api/learn/lessons/${lessonId}/progress`, {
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
      console.error("Erreur mise à jour progression:", error);
    }
  };

  const markLessonComplete = async () => {
    if (!currentLesson) return;

    try {
      setIsMarkingComplete(true);
      await updateProgress(currentLesson.id, "COMPLETED", 100);
      
      // Passer à la leçon suivante
      navigateToNextLesson();
    } finally {
      setIsMarkingComplete(false);
    }
  };

  const navigateToNextLesson = () => {
    if (!course || !currentModule || !currentLesson) return;

    const currentLessonIndex = currentModule.lessons.findIndex(l => l.id === currentLesson.id);
    
    // Vérifier s'il y a une leçon suivante dans le module actuel
    if (currentLessonIndex < currentModule.lessons.length - 1) {
      const nextLesson = currentModule.lessons[currentLessonIndex + 1];
      loadLesson(currentModule.id, nextLesson.id);
    } else {
      // Passer au module suivant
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
    
    // Vérifier s'il y a une leçon précédente dans le module actuel
    if (currentLessonIndex > 0) {
      const previousLesson = currentModule.lessons[currentLessonIndex - 1];
      loadLesson(currentModule.id, previousLesson.id);
    } else {
      // Passer au module précédent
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
    
    const totalLessons = course.modules.reduce((total, module) => 
      total + module.lessons.length, 0);
    
    // TODO: Calculer basé sur les leçons complétées
    return 0;
  };

  const renderContent = () => {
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
          <div className="space-y-4">
            <div className="aspect-video bg-black rounded-lg overflow-hidden shadow-lg">
              {currentLesson.videoUrl ? (
                <video
                  controls
                  className="w-full h-full"
                  src={currentLesson.videoUrl}
                  poster="/api/placeholder/800/450"
                  preload="metadata"
                >
                  Votre navigateur ne supporte pas la lecture vidéo.
                </video>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <Icons.video className="w-20 h-20 mb-4" />
                  <p className="text-lg font-medium">Vidéo non disponible</p>
                  <p className="text-sm">La vidéo sera bientôt mise en ligne</p>
                </div>
              )}
            </div>
            {currentLesson.videoUrl && (
              <div className="flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Icons.play className="w-4 h-4" />
                  <span>Durée: {currentLesson.duration ? `${Math.floor(currentLesson.duration / 60)}:${(currentLesson.duration % 60).toString().padStart(2, '0')}` : 'Non spécifiée'}</span>
                </div>
                <div className="flex items-center gap-4">
                  <button className="flex items-center gap-1 hover:text-black dark:hover:text-white transition-colors">
                    <Icons.download className="w-4 h-4" />
                    Télécharger
                  </button>
                  <button className="flex items-center gap-1 hover:text-black dark:hover:text-white transition-colors">
                    <Icons.maximize className="w-4 h-4" />
                    Plein écran
                  </button>
                </div>
              </div>
            )}
          </div>
        );

      case "AUDIO":
        return (
          <div className="space-y-4">
            <div className="p-8 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
              <div className="flex items-center justify-center mb-6">
                <div className="w-20 h-20 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-lg">
                  <Icons.music className="w-10 h-10 text-purple-600" />
                </div>
              </div>
              
              {currentLesson.audioUrl ? (
                <>
                  <audio
                    controls
                    className="w-full"
                    src={currentLesson.audioUrl}
                    preload="metadata"
                  >
                    Votre navigateur ne supporte pas la lecture audio.
                  </audio>
                  <div className="mt-4 flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-2">
                      <Icons.clock className="w-4 h-4" />
                      <span>Durée: {currentLesson.duration ? `${Math.floor(currentLesson.duration / 60)}:${(currentLesson.duration % 60).toString().padStart(2, '0')}` : 'Non spécifiée'}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <button className="flex items-center gap-1 hover:text-purple-600 transition-colors">
                        <Icons.download className="w-4 h-4" />
                        Télécharger
                      </button>
                      <button className="flex items-center gap-1 hover:text-purple-600 transition-colors">
                        <Icons.repeat className="w-4 h-4" />
                        Répéter
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <p className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">Audio non disponible</p>
                  <p className="text-sm text-gray-500">L'enregistrement sera bientôt disponible</p>
                </div>
              )}
            </div>
            
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Icons.lightBulb className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-1">💡 Conseil d'écoute</h4>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    Écoutez plusieurs fois et répétez à haute voix pour améliorer votre prononciation. 
                    N'hésitez pas à faire des pauses pour noter les mots difficiles.
                  </p>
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
        // Parse the interactive content type from the lesson content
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
            <div className="p-8 bg-gray-50 dark:bg-gray-900 rounded-lg text-center">
              <Icons.play className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                Contenu interactif invalide
              </p>
            </div>
          );
        }

      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin h-8 w-8 border-2 border-black dark:border-white border-t-transparent rounded-full"></div>
          <p className="font-ai-body text-gray-600 dark:text-gray-400">Chargement du cours...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black flex">
      {/* Sidebar - Navigation du cours */}
      <div className={`${isSidebarOpen ? 'w-80' : 'w-0'} transition-all duration-300 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 overflow-hidden`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="font-ai-title font-semibold text-black dark:text-white">
            {course.title}
          </h2>
          <Progress 
            value={calculateOverallProgress()} 
            className="mt-2"
            color="primary"
            size="sm"
          />
          <p className="text-xs text-gray-500 mt-1">
            {calculateOverallProgress()}% complété
          </p>
        </div>

        <div className="overflow-y-auto h-[calc(100vh-120px)]">
          {course.modules.map((module) => (
            <div key={module.id} className="border-b border-gray-200 dark:border-gray-800">
              <div className="p-4 bg-gray-100 dark:bg-gray-800">
                <h3 className="font-ai-title font-medium text-sm text-black dark:text-white">
                  Module {module.order + 1}: {module.title}
                </h3>
              </div>
              
              <div className="py-2">
                {module.lessons.map((lesson) => {
                  const isActive = currentLesson?.id === lesson.id;
                  const isCompleted = userProgress?.status === "COMPLETED" && userProgress.lessonId === lesson.id;
                  
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => loadLesson(module.id, lesson.id)}
                      className={`w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                        isActive ? 'bg-black/5 dark:bg-white/5 border-l-2 border-black dark:border-white' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {isCompleted ? (
                          <Icons.checkCircle className="w-4 h-4 text-green-600" />
                        ) : isActive ? (
                          <Icons.play className="w-4 h-4 text-black dark:text-white" />
                        ) : (
                          <Icons.checkCircle className="w-4 h-4 text-gray-400" />
                        )}
                        <span className={`text-sm ${isActive ? 'font-medium text-black dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                          {lesson.title}
                        </span>
                      </div>
                      {lesson.duration && (
                        <span className="text-xs text-gray-500 ml-6">
                          {lesson.duration} min
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contenu principal */}
      <div className="flex-1">
        {/* Header */}
        <div className="border-b border-gray-200 dark:border-gray-800 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                startContent={<Icons.menu className="w-4 h-4" />}
              />
              
              <div>
                {currentModule && currentLesson && (
                  <>
                    <p className="text-sm text-gray-500 dark:text-gray-500">
                      Module {currentModule.order + 1} - Leçon {currentLesson.order + 1}
                    </p>
                    <h1 className="text-xl font-ai-title font-semibold text-black dark:text-white">
                      {currentLesson.title}
                    </h1>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/catalog")}
                startContent={<Icons.bookOpen className="w-4 h-4" />}
              >
                Catalogue
              </Button>
            </div>
          </div>
        </div>

        {/* Zone de contenu */}
        <div className="p-8">
          {currentLesson && (
            <Card className="border border-gray-200 dark:border-gray-800 mb-6">
              <CardBody className="p-8">
                {currentLesson.description && (
                  <p className="text-gray-600 dark:text-gray-400 font-ai-body mb-6">
                    {currentLesson.description}
                  </p>
                )}
                
                {renderContent()}
              </CardBody>
            </Card>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={navigateToPreviousLesson}
              startContent={<Icons.chevronLeft className="w-4 h-4" />}
            >
              Leçon précédente
            </Button>

            {currentLesson && userProgress?.status !== "COMPLETED" && (
              <Button
                variant="primary"
                onClick={markLessonComplete}
                isLoading={isMarkingComplete}
                startContent={!isMarkingComplete && <Icons.check className="w-4 h-4" />}
              >
                Marquer comme terminé
              </Button>
            )}

            <Button
              variant="outline"
              onClick={navigateToNextLesson}
              endContent={<Icons.chevronRight className="w-4 h-4" />}
            >
              Leçon suivante
            </Button>
          </div>

          {/* Section certificat */}
          {canGenerateCertificate && (
            <Card className="border border-ai/20 bg-ai/5 dark:bg-ai/10 mt-6">
              <CardBody className="p-6 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 bg-ai rounded-full flex items-center justify-center">
                    <Icons.award className="w-8 h-8 text-black" />
                  </div>
                  <div>
                    <h3 className="text-xl font-ai-title font-bold text-black dark:text-white mb-2">
                      Félicitations !
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 font-ai-body mb-4">
                      Vous avez terminé toutes les leçons de ce cours. Générez votre certificat de réussite !
                    </p>
                    <Button
                      variant="primary"
                      onClick={generateCertificate}
                      isLoading={isGeneratingCertificate}
                      startContent={!isGeneratingCertificate && <Icons.award className="w-4 h-4" />}
                      size="lg"
                    >
                      Générer le certificat
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}