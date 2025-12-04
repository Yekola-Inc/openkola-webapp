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
import { OpenKolaAIErgonomic } from "@/shared/components/openkola-ai";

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
  const [lessonProgress, setLessonProgress] = useState<any>({});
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
        fetch(`/api/v1/catalog/courses/${courseId}?includeQuizzes=true`, {
          credentials: "include"
        }),
        fetch(`/api/v1/learning/progress/${courseId}`, {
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
        
        // Transform progress into object indexed by lessonId
        if (progressData.progress && Array.isArray(progressData.progress)) {
          const progressMap: any = {};
          progressData.progress.forEach((p: any) => {
            progressMap[p.lessonId] = p;
          });
          setLessonProgress(progressMap);
        }
        
        // Find the last uncompleted lesson or the first lesson
        let targetLesson = null;
        let targetModule = null;
        
        for (const module of courseData.modules) {
          for (const lesson of module.lessons) {
            if (!progressData.progress?.find((p: any) => p.lessonId === lesson.id && p.isCompleted)) {
              targetLesson = lesson;
              targetModule = module;
              break;
            }
          }
          if (targetLesson) break;
        }
        
        // If all lessons are completed or no progress, load the first one
        if (!targetLesson && courseData.modules.length > 0 && courseData.modules[0].lessons.length > 0) {
          targetModule = courseData.modules[0];
          targetLesson = targetModule.lessons[0];
        }
        
        if (targetModule && targetLesson) {
          loadLesson(targetModule.id, targetLesson.id, courseData);
        }
        
        // Check certificate eligibility
        const allCompleted = courseData.modules.every((module: any) => 
          module.lessons.every((lesson: any) => 
            progressData.progress?.find((p: any) => p.lessonId === lesson.id && p.isCompleted)
          )
        );
        setCanGenerateCertificate(allCompleted);
      }
    } catch (error: any) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadLesson = async (moduleId: string, lessonId: string, courseData?: any) => {
    try {
      const response = await fetch(`/api/v1/learn/lessons/${lessonId}`, {
        credentials: "include"
      });

      if (!response.ok) {
        throw new Error("Error loading lesson");
      }

      const lessonData = await response.json();
      setCurrentLesson(lessonData);

      // Use courseData passed as parameter or the course state
      const currentCourse = courseData || course;
      const module = currentCourse?.modules.find((m: any) => m.id === moduleId);
      if (module) {
        setCurrentModule(module);
      }

      await updateProgress(lessonId, "IN_PROGRESS", 0);
    } catch (error: any) {
      console.error("Error loading lesson:", error);
      
      // Fallback: use already loaded course data
      const currentCourse = courseData || course;
      if (currentCourse) {
        const module = currentCourse.modules.find((m: any) => m.id === moduleId);
        const lesson = module?.lessons.find((l: any) => l.id === lessonId);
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
      
      const response = await fetch(`/api/v1/courses/${courseId}/certificate`, {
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
        
        // Update lessonProgress
        setLessonProgress((prev: any) => ({
          ...prev,
          [lessonId]: {
            lessonId: lessonId,
            isCompleted: status === "COMPLETED",
            completedAt: status === "COMPLETED" ? new Date() : null
          }
        }));
        
        // Check if all lessons are completed for certificate
        if (course) {
          const updatedProgress = {
            ...lessonProgress,
            [lessonId]: {
              lessonId: lessonId,
              isCompleted: status === "COMPLETED",
              completedAt: status === "COMPLETED" ? new Date() : null
            }
          };
          
          const allCompleted = course.modules.every((module: any) => 
            module.lessons.every((lesson: any) => 
              updatedProgress[lesson.id]?.isCompleted
            )
          );
          setCanGenerateCertificate(allCompleted);
        }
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
    console.log('navigateToNextLesson called', { course: !!course, currentModule: !!currentModule, currentLesson: !!currentLesson });
    if (!course || !currentModule || !currentLesson) return;

    const currentLessonIndex = currentModule.lessons.findIndex(l => l.id === currentLesson.id);
    console.log('Current lesson index:', currentLessonIndex, 'Total lessons:', currentModule.lessons.length);
    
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
    console.log('navigateToPreviousLesson called', { course: !!course, currentModule: !!currentModule, currentLesson: !!currentLesson });
    if (!course || !currentModule || !currentLesson) return;

    const currentLessonIndex = currentModule.lessons.findIndex(l => l.id === currentLesson.id);
    console.log('Current lesson index:', currentLessonIndex);
    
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
    
    // Calculate total number of lessons
    let totalLessons = 0;
    let completedLessons = 0;
    
    course.modules.forEach(module => {
      totalLessons += module.lessons.length;
      module.lessons.forEach(lesson => {
        // Check if this lesson is completed in lessonProgress
        if (lessonProgress && lessonProgress[lesson.id]?.isCompleted) {
          completedLessons++;
        }
      });
    });
    
    if (totalLessons === 0) return 0;
    return Math.round((completedLessons / totalLessons) * 100);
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
      <div className="bg-white dark:bg-black rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        {/* Header moderne de la lesson */}
        <div className="bg-white dark:bg-black px-6 py-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 flex-1">
              {/* Icon moderne */}
              <div className="w-12 h-12 bg-ai rounded-lg flex items-center justify-center flex-shrink-0">
                {currentLesson.type === "VIDEO" && <Icons.video className="w-6 h-6 text-black" />}
                {currentLesson.type === "AUDIO" && <Icons.music className="w-6 h-6 text-black" />}
                {currentLesson.type === "TEXT" && <Icons.fileText className="w-6 h-6 text-black" />}
                {currentLesson.type === "INTERACTIVE" && <Icons.zap className="w-6 h-6 text-black" />}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-900 rounded-full text-xs font-medium text-gray-600 dark:text-gray-400">
                    {currentLesson.type}
                  </span>
                  {currentLesson.duration && (
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-900 rounded-full text-xs font-medium text-ai">
                      {Math.floor(currentLesson.duration / 60)}:{(currentLesson.duration % 60).toString().padStart(2, '0')}min
                    </span>
                  )}
                </div>
                <h1 className="text-xl font-bold text-black dark:text-white mb-2 leading-tight">{currentLesson.title}</h1>
                {currentLesson.description && (
                  <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{currentLesson.description}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setShowNotes(!showNotes)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors"
              >
                <Icons.fileText className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </Button>
              <Button
                onClick={toggleFullscreen}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors"
              >
                <Icons.maximize className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </Button>
            </div>
          </div>
        </div>

        {/* Contenu de la lesson - Style moderne */}
        <div className="p-8">
          {renderLessonContent()}
        </div>

        {/* Actions modernes de la lesson */}
        <div className="border-t border-gray-200 dark:border-gray-800 px-8 py-6 bg-gray-50 dark:bg-gray-950 relative z-10">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                console.log('Previous button clicked!');
                navigateToPreviousLesson();
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-black hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-700 dark:text-gray-300 rounded-lg transition-all duration-200 border border-gray-200 dark:border-gray-700 cursor-pointer pointer-events-auto select-none focus:outline-none focus:ring-2 focus:ring-ai active:scale-95"
            >
              <Icons.chevronLeft className="w-4 h-4" />
              <span className="font-medium text-sm">{t('navigation.previous')}</span>
            </button>

            {userProgress?.status !== "COMPLETED" && (
              <Button
                onClick={markLessonComplete}
                isLoading={isMarkingComplete}
                className="flex items-center gap-2 px-6 py-3 bg-ai text-black hover:bg-ai/90 rounded-lg font-semibold transition-colors"
              >
                {!isMarkingComplete && <Icons.checkCircle className="w-4 h-4" />}
                <span>{t('learning.complete')}</span>
              </Button>
            )}

            <button
              type="button"
              onClick={() => {
                console.log('Next button clicked!');
                navigateToNextLesson();
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-black hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-700 dark:text-gray-300 rounded-lg transition-all duration-200 border border-gray-200 dark:border-gray-700 cursor-pointer pointer-events-auto select-none focus:outline-none focus:ring-2 focus:ring-ai active:scale-95"
            >
              <span className="font-medium text-sm">{t('navigation.next')}</span>
              <Icons.chevronRight className="w-4 h-4" />
            </button>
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
          <div className="space-y-8">
            <div className="aspect-video bg-black rounded-lg overflow-hidden">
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
            
            {/* Contenu textuel de la leçon vidéo */}
            {currentLesson.content && (
              <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
                <h3 className="text-lg font-semibold text-black dark:text-white mb-4 flex items-center gap-2">
                  <Icons.fileText className="w-5 h-5 text-ai" />
                  Lesson Content
                </h3>
                <div className="prose prose-lg dark:prose-invert max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {currentLesson.content}
                  </ReactMarkdown>
                </div>
              </div>
            )}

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
          <div className="space-y-8">
            <div className="bg-gray-100 dark:bg-gray-900 rounded-lg p-8 border border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-center mb-6">
                <div className="w-24 h-24 bg-ai rounded-lg flex items-center justify-center">
                  <Icons.music className="w-12 h-12 text-black" />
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
            
            {/* Contenu textuel de la leçon audio */}
            {currentLesson.content && (
              <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
                <h3 className="text-lg font-semibold text-black dark:text-white mb-4 flex items-center gap-2">
                  <Icons.fileText className="w-5 h-5 text-ai" />
                  Lesson Content
                </h3>
                <div className="prose prose-lg dark:prose-invert max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {currentLesson.content}
                  </ReactMarkdown>
                </div>
              </div>
            )}
            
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
          // Check if we have content
          if (!currentLesson.content) {
            return (
              <div className="p-8 bg-gray-100 dark:bg-gray-900 text-center">
                <Icons.lightBulb className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-xl font-medium text-gray-600 dark:text-gray-400 mb-2">
                  Interactive Content Coming Soon
                </p>
                <p className="text-gray-500">
                  This interactive lesson is being prepared for you.
                </p>
                <div className="mt-6">
                  <Button 
                    variant="primary"
                    onClick={markLessonComplete}
                    className="bg-black dark:bg-white text-white dark:text-black"
                  >
                    Mark as Complete
                  </Button>
                </div>
              </div>
            );
          }

          // Try to parse JSON content
          let interactiveData;
          try {
            interactiveData = JSON.parse(currentLesson.content);
          } catch (jsonError) {
            console.error("JSON parsing error:", jsonError);
            console.error("Content:", currentLesson.content);
            throw new Error("Invalid JSON content");
          }

          // Check that we have a valid type
          if (!interactiveData.type) {
            interactiveData.type = "FLASHCARDS"; // default fallback
          }

          return (
            <InteractiveContent
              type={interactiveData.type}
              content={interactiveData}
              onComplete={(score) => {
                if (score >= 70) {
                  markLessonComplete();
                }
              }}
            />
          );
        } catch (error) {
          console.error("Interactive content error:", error);
          return (
            <div className="p-8 bg-gray-100 dark:bg-gray-900 text-center">
              <Icons.alertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl font-medium text-gray-600 dark:text-gray-400 mb-2">
                Invalid Interactive Content
              </p>
              <p className="text-gray-500 mb-4">
                This lesson content cannot be displayed correctly
              </p>
              <details className="text-left max-w-md mx-auto">
                <summary className="cursor-pointer text-sm text-gray-400 hover:text-gray-600">
                  Show details
                </summary>
                <pre className="mt-2 p-3 bg-gray-200 dark:bg-gray-800 text-xs text-gray-700 dark:text-gray-300 rounded overflow-x-auto">
                  {error instanceof Error ? error.message : 'Unknown error'}
                </pre>
              </details>
              <div className="mt-6">
                <Button 
                  variant="primary"
                  onClick={markLessonComplete}
                  className="bg-black dark:bg-white text-white dark:text-black"
                >
                  Skip & Mark Complete
                </Button>
              </div>
            </div>
          );
        }

      default:
        return null;
    }
  };

  const renderSidebar = () => (
    <div className={`${isSidebarOpen ? 'w-80' : 'w-0'} transition-all duration-300 bg-white dark:bg-black border-r border-gray-200 dark:border-gray-800 overflow-hidden`}>
      {/* Header du cours - Design flat et ergonomique */}
      <div className="p-4 bg-black dark:bg-white border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-ai rounded-lg flex items-center justify-center">
              <Icons.bookOpen className="w-5 h-5 text-black" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white dark:text-black truncate max-w-48">
                {course?.title}
              </h2>
              <p className="text-gray-400 dark:text-gray-600 text-xs">OpenKola Course</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsSidebarOpen(false)}
            className="text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-100"
          >
            <Icons.chevronLeft className="w-4 h-4" />
          </Button>
        </div>
        
        {/* Progress bar flat design */}
        <div className="space-y-3">
          <div className="h-2 bg-gray-800 dark:bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-ai transition-all duration-700 ease-out rounded-full"
              style={{ width: `${calculateOverallProgress()}%` }}
            ></div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-300 dark:text-gray-700 text-xs font-medium uppercase tracking-wide">
              Progress
            </span>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-white dark:text-black">
                {calculateOverallProgress()}%
              </span>
              {calculateOverallProgress() === 100 && (
                <div className="w-5 h-5 bg-accent rounded flex items-center justify-center">
                  <Icons.trophy className="w-3 h-3 text-black" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Liste des modules et lessons - Design ergonomique */}
      <div className="overflow-y-auto h-[calc(100vh-200px)] bg-gray-50 dark:bg-gray-900">
        {course?.modules.map((module, moduleIndex) => (
          <div key={module.id} className="mb-1">
            {/* En-tête du module - Design épuré */}
            <div className="p-3 bg-white dark:bg-black border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 bg-ai rounded flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-black">{moduleIndex + 1}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-black dark:text-white text-sm truncate">
                    {module.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {module.lessons.length} lessons
                    </span>
                    <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Module {moduleIndex + 1}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Liste des lessons - Cards modernes */}
            <div className="space-y-1 p-2">
              {module.lessons.map((lesson, lessonIndex) => {
                const isActive = currentLesson?.id === lesson.id;
                const isCompleted = lessonProgress[lesson.id]?.isCompleted || false;
                
                return (
                  <button
                    key={lesson.id}
                    onClick={() => loadLesson(module.id, lesson.id)}
                    className={`w-full p-3 text-left rounded-lg transition-all duration-200 relative ${
                      isActive 
                        ? 'bg-ai/10 dark:bg-ai/10 border-2 border-ai shadow-sm' 
                        : isCompleted
                        ? 'bg-accent/5 dark:bg-accent/10 hover:bg-accent/10 dark:hover:bg-accent/15 border border-accent/20 dark:border-accent/30'
                        : 'bg-white dark:bg-black hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Status indicator ergonomique */}
                      <div className="flex-shrink-0 pt-0.5">
                        {isCompleted ? (
                          <div className="w-5 h-5 bg-accent rounded-full flex items-center justify-center">
                            <Icons.check className="w-3 h-3 text-black" />
                          </div>
                        ) : isActive ? (
                          <div className="w-5 h-5 bg-ai rounded-full flex items-center justify-center">
                            <Icons.play className="w-2.5 h-2.5 text-black" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{lessonIndex + 1}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className={`text-sm font-medium truncate ${
                            isActive 
                              ? 'text-gray-900 dark:text-gray-100 font-semibold' 
                              : isCompleted
                              ? 'text-gray-800 dark:text-gray-200 font-medium'
                              : 'text-gray-900 dark:text-gray-100'
                          }`}>
                            {lesson.title}
                          </h4>
                          
                          {/* Type & Quiz indicators */}
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {lesson.type === "VIDEO" && <Icons.video className={`w-3 h-3 ${isActive ? 'text-ai' : 'text-gray-500 dark:text-gray-400'}`} />}
                            {lesson.type === "AUDIO" && <Icons.music className={`w-3 h-3 ${isActive ? 'text-ai' : 'text-gray-500 dark:text-gray-400'}`} />}
                            {lesson.type === "TEXT" && <Icons.fileText className={`w-3 h-3 ${isActive ? 'text-ai' : 'text-gray-500 dark:text-gray-400'}`} />}
                            {lesson.type === "QUIZ" && <Icons.target className={`w-3 h-3 ${isActive ? 'text-ai' : 'text-gray-500 dark:text-gray-400'}`} />}
                            {lesson.type === "INTERACTIVE" && <Icons.zap className={`w-3 h-3 ${isActive ? 'text-ai' : 'text-gray-500 dark:text-gray-400'}`} />}
                          </div>
                        </div>
                        
                        {/* Bottom row */}
                        <div className="flex items-center justify-between mt-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-xs ${
                              isActive 
                                ? 'text-ai' 
                                : isCompleted
                                ? 'text-gray-600 dark:text-gray-400'
                                : 'text-gray-500 dark:text-gray-400'
                            }`}>
                              {lesson.duration ? `${Math.floor(lesson.duration / 60)}:${(lesson.duration % 60).toString().padStart(2, '0')}min` : 'No duration'}
                            </span>
                            {isCompleted && (
                              <span className="px-2 py-0.5 bg-accent/20 dark:bg-accent/30 text-gray-900 dark:text-gray-100 text-xs font-semibold rounded-full border border-accent/30">
                                {t('learning.completed')}
                              </span>
                            )}
                          </div>
                          
                          {/* Quiz badge ergonomique */}
                          {(lesson as any).quiz && (
                            <div className="px-2 py-1 bg-accent rounded-full flex items-center gap-1">
                              <Icons.target className="w-2.5 h-2.5 text-black" />
                              <span className="text-xs text-black font-bold">
                                {(lesson as any).quiz.questions?.length || 0}Q
                              </span>
                            </div>
                          )}
                        </div>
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
        
        {/* Zone de contenu principal avec AI sidebar */}
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header moderne - Style flat */}
          <div className="bg-white dark:bg-black border-b border-gray-200 dark:border-gray-800 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {!isSidebarOpen && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors"
                  >
                    <Icons.menu className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </Button>
                )}
                
                {currentModule && currentLesson && (
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-900 rounded-full text-xs font-medium text-gray-600 dark:text-gray-400">
                      Module {currentModule.order + 1}
                    </span>
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-900 rounded-full text-xs font-medium text-gray-600 dark:text-gray-400">
                      Lesson {currentLesson.order + 1}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <Icons.bookmark className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <Icons.share className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push("/dashboard")}
                  className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors border border-gray-200 dark:border-gray-700"
                >
                  <Icons.home className="w-4 h-4 text-gray-600 dark:text-gray-400 mr-2" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('navigation.dashboard')}</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Zone de contenu moderne avec design flat */}
          <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950">
            <div className="max-w-5xl mx-auto p-6">
              {renderContent()}
              
              {/* Section certificat moderne - Style flat */}
              {canGenerateCertificate && (
                <div className="mt-6">
                  <div className="bg-white dark:bg-black rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm p-8 text-center">
                    <div className="flex flex-col items-center gap-6">
                      <div className="w-16 h-16 bg-ai rounded-lg flex items-center justify-center">
                        <Icons.award className="w-8 h-8 text-black" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-black dark:text-white mb-2">
                          {t('learning.congratulations')}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-lg">
                          {t('learning.courseCompleted')}
                        </p>
                        <Button
                          onClick={generateCertificate}
                          isLoading={isGeneratingCertificate}
                          size="lg"
                          className="px-8 py-3 text-base bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-100 rounded-lg font-medium transition-colors border border-gray-200 dark:border-gray-700"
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
          
        {/* OpenKola AI Sidebar - Ergonomic with Course Context */}
        {course && user && (
          <OpenKolaAIErgonomic
            context={{
              courseId: courseId,
              userId: user.id,
              metadata: {
                lessonId: currentLesson?.id,
                lessonTitle: currentLesson?.title,
                lessonContent: currentLesson?.content?.substring(0, 3000), // Limit context size
                lessonType: currentLesson?.type,
                moduleTitle: currentModule?.title,
                courseTitle: course.title,
                languageTaught: (course as any).languageTaught
              }
            }}
            config={{
              welcomeMessage: currentLesson
                ? `Bonjour! Je suis votre assistant IA pour le cours "${course.title}".

Vous etes actuellement sur la lecon: **${currentLesson.title}**
${currentModule ? `Module: ${currentModule.title}` : ''}

Je peux vous aider a:
• Comprendre le contenu de cette lecon
• Repondre a vos questions
• Expliquer les concepts difficiles
• Suggerer des exercices pratiques

Posez-moi vos questions!`
                : `Bonjour! Je suis votre assistant IA pour "${course.title}".

Selectionnez une lecon pour que je puisse vous aider de maniere plus precise.`,
              placeholder: currentLesson
                ? `Question sur "${currentLesson.title}"...`
                : "Posez une question sur ce cours..."
            }}
          />
        )}
      </div>
      <>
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
      </>
    </div>
  );
}