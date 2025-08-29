"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { useTranslations } from "@/contexts/i18n-context";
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
  creator: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
  isEnrolled: boolean;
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
  mediaFiles?: MediaFile[];
}

interface MediaFile {
  id: string;
  url: string;
  originalName: string;
  mimeType: string;
  category: string;
}

interface UserProgress {
  courseId: string;
  moduleId?: string;
  lessonId?: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  progressPercentage: number;
  completedAt?: string;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function ModernLearningPage() {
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
  const t = useTranslations();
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
        fetch(`/api/catalog/courses/${courseId}`, {
          credentials: "include"
        }),
        fetch(`/api/learning/progress/${courseId}`, {
          credentials: "include"
        })
      ]);

      if (!courseResponse.ok) {
        throw new Error("Error loading course");
      }

      const courseData = await courseResponse.json();
      setCourse(courseData);

      if (progressResponse.ok) {
        const progressData = await progressResponse.json();
        setUserProgress(progressData);
        checkCertificateEligibility(courseData, progressData);

        if (progressData.lessonId && progressData.moduleId) {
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
      const response = await fetch(`/api/learn/lessons/${lessonId}`, {
        credentials: "include"
      });

      if (!response.ok) {
        throw new Error("Error loading lesson");
      }

      const lessonData = await response.json();
      setCurrentLesson(lessonData);

      const module = course?.modules.find(m => m.id === moduleId);
      if (module) {
        setCurrentModule(module);
      }

      await updateProgress(lessonId, "IN_PROGRESS", 0);
    } catch (error: any) {
      console.error("Error loading lesson:", error);
      
      // Fallback: utiliser les données du cours déjà chargé
      if (course) {
        const module = course.modules.find(m => m.id === moduleId);
        const lesson = module?.lessons.find(l => l.id === lessonId);
        if (module && lesson) {
          setCurrentModule(module);
          setCurrentLesson(lesson);
        }
      }
    }
  };

  const checkCertificateEligibility = (courseData: Course, progressData: any) => {
    if (!courseData || !progressData) return;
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
        throw new Error(errorData.error || "Error generating certificate");
      }

      const data = await response.json();
      router.push(`/certificate/${data.certificate.id}`);
    } catch (error: any) {
      console.error("Error generating certificate:", error);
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
      console.error("Error updating progress:", error);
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
      <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 overflow-hidden">
        {/* Header de la lesson */}
        <div className="bg-black dark:bg-white text-white dark:text-black px-6 py-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Chip size="sm" className="bg-white/20 dark:bg-black/20 text-white dark:text-black">
                  {currentLesson.type === "VIDEO" && "VIDEO"}
                  {currentLesson.type === "AUDIO" && "AUDIO"}
                  {currentLesson.type === "TEXT" && "TEXT"}
                  {currentLesson.type === "QUIZ" && "QUIZ"}
                  {currentLesson.type === "INTERACTIVE" && "INTERACTIVE"}
                </Chip>
                {currentLesson.duration && (
                  <Chip size="sm" className="bg-white/20 dark:bg-black/20 text-white dark:text-black">
                    {Math.floor(currentLesson.duration / 60)}:{(currentLesson.duration % 60).toString().padStart(2, '0')}min
                  </Chip>
                )}
              </div>
              <h1 className="text-xl font-semibold mb-2">{currentLesson.title}</h1>
              {currentLesson.description && (
                <p className="text-gray-300 dark:text-gray-700 text-sm">{currentLesson.description}</p>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowNotes(!showNotes)}
                className="text-white dark:text-black hover:bg-white/20 dark:hover:bg-black/20"
              >
                <Icons.fileText className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleFullscreen}
                className="text-white dark:text-black hover:bg-white/20 dark:hover:bg-black/20"
              >
                <Icons.maximize className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Contenu de la lesson */}
        <div className="p-6">
          {renderLessonContent()}
        </div>

        {/* Actions de la lesson */}
        <div className="border-t border-gray-200 dark:border-gray-800 px-6 py-4 bg-white dark:bg-black">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={navigateToPreviousLesson}
              startContent={<Icons.chevronLeft className="w-4 h-4" />}
              className="hover:bg-gray-100 dark:hover:bg-gray-900 text-black dark:text-white"
            >
              {t('navigation.previous')}
            </Button>

            {userProgress?.status !== "COMPLETED" && (
              <Button
                variant="primary"
                onClick={markLessonComplete}
                isLoading={isMarkingComplete}
                startContent={!isMarkingComplete && <Icons.checkCircle className="w-4 h-4" />}
                size="lg"
                className="px-6 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-100"
              >
                {t('learning.complete')}
              </Button>
            )}

            <Button
              variant="ghost"
              onClick={navigateToNextLesson}
              endContent={<Icons.chevronRight className="w-4 h-4" />}
              className="hover:bg-gray-100 dark:hover:bg-gray-900 text-black dark:text-white"
            >
              {t('navigation.next')}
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
        // Chercher les fichiers vidéo dans mediaFiles
        const videoFile = currentLesson.mediaFiles?.find(f => f.mimeType.startsWith('video/'));
        const videoUrl = videoFile?.url || currentLesson.videoUrl;
        
        return (
          <div className="space-y-6">
            <div className="aspect-video bg-black overflow-hidden">
              {videoUrl ? (
                <video
                  controls
                  className="w-full h-full"
                  src={videoUrl}
                  poster="/api/v1/placeholder/800/450"
                  preload="metadata"
                >
                  {t('learning.videoNotSupported')}
                </video>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <Icons.video className="w-20 h-20 mb-4" />
                  <p className="text-xl font-medium">{t('learning.videoNotAvailable')}</p>
                  <p className="text-sm">{t('learning.videoComingSoon')}</p>
                </div>
              )}
            </div>

            {/* Contrôles avancés */}
            {videoUrl && (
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
                    {t('common.download')}
                  </Button>
                </div>
              </div>
            )}
          </div>
        );

      case "AUDIO":
        // Chercher les fichiers audio dans mediaFiles
        const audioFile = currentLesson.mediaFiles?.find(f => f.mimeType.startsWith('audio/'));
        const audioUrl = audioFile?.url || currentLesson.audioUrl;
        
        return (
          <div className="space-y-6">
            <div className="bg-gray-100 dark:bg-gray-900 p-6">
              <div className="flex items-center justify-center mb-6">
                <div className="w-24 h-24 bg-white dark:bg-gray-800 flex items-center justify-center">
                  <Icons.music className="w-12 h-12 text-gray-600" />
                </div>
              </div>
              
              {audioUrl ? (
                <audio
                  controls
                  className="w-full"
                  src={audioUrl}
                  preload="metadata"
                >
                  {t('learning.audioNotSupported')}
                </audio>
              ) : (
                <div className="text-center text-gray-600 dark:text-gray-400">
                  <p className="text-lg font-medium mb-2">{t('learning.audioNotAvailable')}</p>
                  <p className="text-sm">{t('learning.audioComingSoon')}</p>
                </div>
              )}
            </div>
            
            {/* Conseils d'écoute */}
            <div className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                  <Icons.lightBulb className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">💡 {t('learning.listeningTips')}</h4>
                  <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                    <li>• {t('learning.listenMultipleTimes')}</li>
                    <li>• {t('learning.repeatOutLoud')}</li>
                    <li>• {t('learning.takeDifficultWordsNotes')}</li>
                    <li>• {t('learning.useHeadphones')}</li>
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
            <div className="p-8 bg-gray-100 dark:bg-gray-900 text-center">
              <Icons.alertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl font-medium text-gray-600 dark:text-gray-400 mb-2">
                {t('learning.invalidInteractiveContent')}
              </p>
              <p className="text-gray-500">
                {t('learning.cannotDisplayContent')}
              </p>
            </div>
          );
        }

      default:
        return null;
    }
  };

  const renderSidebar = () => (
    <div className={`${isSidebarOpen ? 'w-80' : 'w-0'} transition-all duration-300 bg-white dark:bg-black border-r border-gray-200 dark:border-gray-800 overflow-hidden`}>
      {/* Header du cours */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-black">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-black dark:text-white truncate">
            {course?.title.toUpperCase()}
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
            <span className="text-gray-500 dark:text-gray-400 text-xs">
              {t('learning.progress').toUpperCase()}
            </span>
            <span className="font-semibold text-black dark:text-white">
              {calculateOverallProgress()}%
            </span>
          </div>
        </div>
      </div>

      {/* Liste des modules et lessons */}
      <div className="overflow-y-auto h-[calc(100vh-200px)]">
        {course?.modules.map((module, moduleIndex) => (
          <div key={module.id} className="border-b border-gray-200 dark:border-gray-800">
            {/* En-tête du module */}
            <div className="p-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-black dark:bg-white flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-semibold text-white dark:text-black">{moduleIndex + 1}</span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-medium text-black dark:text-white text-sm truncate">
                    {t('learning.module')} {moduleIndex + 1}: {module.title}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {module.lessons.length} {t('learning.lessons')}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Liste des lessons */}
            <div className="divide-y divide-gray-200 dark:divide-gray-800">
              {module.lessons.map((lesson, lessonIndex) => {
                const isActive = currentLesson?.id === lesson.id;
                const isCompleted = userProgress?.status === "COMPLETED" && userProgress.lessonId === lesson.id;
                
                return (
                  <button
                    key={lesson.id}
                    onClick={() => loadLesson(module.id, lesson.id)}
                    className={`w-full p-4 text-left hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors ${
                      isActive ? 'bg-gray-100 dark:bg-gray-900 border-r-2 border-black dark:border-white' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        {isCompleted ? (
                          <div className="w-6 h-6 bg-black dark:bg-white flex items-center justify-center">
                            <Icons.check className="w-3 h-3 text-white dark:text-black" />
                          </div>
                        ) : isActive ? (
                          <div className="w-6 h-6 bg-black dark:bg-white flex items-center justify-center">
                            <Icons.play className="w-3 h-3 text-white dark:text-black" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{lessonIndex + 1}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-sm truncate ${
                            isActive 
                              ? 'text-black dark:text-white font-semibold' 
                              : 'text-gray-700 dark:text-gray-300'
                          }`}>
                            {lesson.title}
                          </span>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {lesson.type === "VIDEO" && <Icons.video className="w-3 h-3 text-gray-500 dark:text-gray-400" />}
                            {lesson.type === "AUDIO" && <Icons.music className="w-3 h-3 text-gray-500 dark:text-gray-400" />}
                            {lesson.type === "TEXT" && <Icons.fileText className="w-3 h-3 text-gray-500 dark:text-gray-400" />}
                            {lesson.type === "QUIZ" && <Icons.target className="w-3 h-3 text-gray-500 dark:text-gray-400" />}
                            {lesson.type === "INTERACTIVE" && <Icons.zap className="w-3 h-3 text-gray-500 dark:text-gray-400" />}
                          </div>
                        </div>
                        {lesson.duration && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {Math.floor(lesson.duration / 60)}:{(lesson.duration % 60).toString().padStart(2, '0')}min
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
      <div className="w-80 bg-white dark:bg-black border-l border-gray-200 dark:border-gray-800">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-black dark:text-white">{t('learning.notesPanel')}</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowNotes(false)}
              className="hover:bg-gray-100 dark:hover:bg-gray-900"
            >
              <Icons.close className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="p-4">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('learning.enterNotes')}
            className="w-full h-96 p-3 border border-gray-200 dark:border-gray-800 resize-none focus:ring-1 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white bg-white dark:bg-black text-black dark:text-white text-sm"
          />
          <Button 
            variant="primary" 
            size="sm" 
            className="w-full mt-3 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-100"
          >
            <Icons.save className="w-4 h-4 mr-2" />
            {t('learning.saveNotes')}
          </Button>
        </div>
      </div>
    )
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-8 h-8 border-2 border-gray-300 dark:border-gray-700 border-t-black dark:border-t-white rounded-full animate-spin"></div>
          </div>
          <div className="text-center">
            <p className="text-lg font-medium text-black dark:text-white mb-2">
              {t('common.loading')}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t('learning.preparingSession')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <Icons.alertCircle className="w-12 h-12 text-black dark:text-white mx-auto mb-4" />
          <h2 className="text-xl font-bold text-black dark:text-white mb-2">{t('errors.notFound')}</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {t('learning.courseNotFoundOrDenied')}
          </p>
          <Button 
            variant="primary" 
            onClick={() => router.push("/catalog")}
            className="bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-100"
          >
            {t('navigation.catalog')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black transition-colors">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar moderne */}
        {renderSidebar()}
        
        {/* Zone de contenu principal */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header épuré AI-style */}
          <div className="bg-white dark:bg-black border-b border-gray-200 dark:border-gray-800 px-6 py-4">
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
                      <Chip size="sm" variant="flat" className="bg-gray-100 dark:bg-gray-900 text-black dark:text-white text-xs">
                        {t('learning.module')} {currentModule.order + 1}
                      </Chip>
                      <span className="text-sm text-gray-500">•</span>
                      <Chip size="sm" variant="flat" className="bg-gray-100 dark:bg-gray-900 text-black dark:text-white text-xs">
                        {t('learning.lesson')} {currentLesson.order + 1}
                      </Chip>
                    </div>
                    <h1 className="text-lg font-semibold text-black dark:text-white">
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
                  {t('navigation.dashboard')}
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
                  <div className="border border-gray-200 dark:border-gray-800 bg-white dark:bg-black p-8 text-center">
                    <div className="flex flex-col items-center gap-6">
                      <div className="w-16 h-16 bg-black dark:bg-white flex items-center justify-center">
                        <Icons.award className="w-8 h-8 text-white dark:text-black" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                          🎉 {t('learning.congratulations')}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-lg">
                          {t('learning.courseCompleted')}
                        </p>
                        <Button
                          variant="primary"
                          onClick={generateCertificate}
                          isLoading={isGeneratingCertificate}
                          size="lg"
                          className="px-8 py-3 text-lg bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-100"
                        >
                          {!isGeneratingCertificate && <Icons.download className="w-5 h-5 mr-2" />}
                          {t('learning.generateCertificate')}
                        </Button>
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