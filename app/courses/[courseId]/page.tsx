"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { useTranslations } from "@/contexts/i18n-context";
import { Card, CardBody } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Chip } from "@heroui/chip";
import { Tabs, Tab } from "@heroui/tabs";
import { Avatar } from "@heroui/avatar";
import { Progress } from "@heroui/progress";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// ========================================
// TYPES
// ========================================

interface Course {
  id: string;
  title: string;
  description: string;
  shortDescription?: string;
  type: string;
  languageTaught: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  region?: string;
  tags: string[];
  coverImage?: string;
  thumbnail?: string;
  isFree: boolean;
  isPublic: boolean;
  previewLessons?: string[];
  rating?: number;
  totalRatings?: number;
  enrollmentsCount?: number;
  creator: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
    avatar?: string;
    bio?: string;
  };
  modules: Module[];
  _count: {
    enrollments: number;
    reviews: number;
  };
  isEnrolled?: boolean;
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
  type: "TEXT" | "VIDEO" | "AUDIO" | "QUIZ" | "INTERACTIVE";
  duration?: number;
  order: number;
  mediaFiles?: MediaFile[];
}

interface MediaFile {
  id: string;
  originalName: string;
  fileName?: string;
  url: string;
  mimeType: string;
  size: number;
  category: "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT";
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function CourseDetailPage() {
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  // Gestion de la touche Escape pour fermer le modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showPreview) {
        setShowPreview(false);
        setSelectedLesson(null);
      }
    };

    if (showPreview) {
      document.addEventListener('keydown', handleEscape);
      // Empêcher le scroll du body quand le modal est ouvert
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [showPreview]);
  
  const { user } = useAuth();
  const t = useTranslations();
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId as string;

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
    
    if (!user) {
      router.push("/auth/login");
      return;
    }

    if (courseId) {
      loadCourse();
    }
  }, [user, courseId]);

  const loadCourse = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/v1/catalog/courses/${courseId}`, {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setCourse(data);
      } else if (response.status === 404) {
        // Course not found, redirect to catalog
        router.push("/catalog");
      } else {
        // Other errors, retry once after a short delay
        setTimeout(() => {
          loadCourse();
        }, 1000);
      }
    } catch (error) {
      console.error("Erreur chargement cours:", error);
      // Don't immediately redirect on network errors, allow retry
      setTimeout(() => {
        if (!course) {
          router.push("/catalog");
        }
      }, 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!course) return;
    
    setIsEnrolling(true);
    try {
      const response = await fetch(`/api/v1/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ courseId: course.id })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setCourse({ ...course, isEnrolled: true });
        // Optionnel : afficher un message de succès
        console.log("Inscription réussie!");
      } else {
        console.error("Erreur inscription:", data.error);
        // Optionnel : afficher le message d'erreur à l'utilisateur
      }
    } catch (error) {
      console.error("Erreur inscription:", error);
    } finally {
      setIsEnrolling(false);
    }
  };

  const getPreviewLesson = () => {
    if (!course?.previewLessons?.length) return null;
    for (const module of course.modules) {
      for (const lesson of module.lessons) {
        if (course.previewLessons.includes(lesson.id)) {
          return lesson;
        }
      }
    }
    return null;
  };

  const getTotalDuration = () => {
    if (!course) return "0 min";
    const totalMinutes = course.modules.reduce((total, module) => {
      return total + module.lessons.reduce((lessonTotal, lesson) => 
        lessonTotal + (lesson.duration || 0), 0);
    }, 0);
    
    if (totalMinutes < 60) return `${totalMinutes} min`;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
  };

  const getTotalLessons = () => {
    if (!course) return 0;
    return course.modules.reduce((total, module) => total + module.lessons.length, 0);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "BEGINNER": return "success";
      case "INTERMEDIATE": return "warning";
      case "ADVANCED": return "danger";
      default: return "default";
    }
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case "BEGINNER": return t('catalog.beginner');
      case "INTERMEDIATE": return t('catalog.intermediate');
      case "ADVANCED": return t('catalog.advanced');
      default: return level;
    }
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case "VIDEO": return <Icons.video className="w-4 h-4 text-blue-600" />;
      case "AUDIO": return <Icons.music className="w-4 h-4 text-purple-600" />;
      case "QUIZ": return <Icons.checkCircle className="w-4 h-4 text-green-600" />;
      case "INTERACTIVE": return <Icons.play className="w-4 h-4 text-orange-600" />;
      default: return <Icons.fileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const isPreviewLesson = (lessonId: string) => {
    return course?.previewLessons?.includes(lessonId) || false;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full"></div>
          <p className="text-gray-600 dark:text-gray-400">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return null;
  }

  const previewLesson = getPreviewLesson();

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Hero Section */}
      <div className="bg-slate-900 relative overflow-hidden">
        {/* AI-inspired subtle elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-ai/10 rounded-full blur-3xl -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-warning/8 rounded-full blur-2xl translate-y-24 -translate-x-24"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/50 to-transparent"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Informations principales */}
            <div className="lg:col-span-2 space-y-6">
              <div className="space-y-5">
                {/* Breadcrumb minimaliste */}
                <div className="flex items-center gap-3 text-sm">
                  <div className="flex items-center gap-2 px-3 py-1 bg-ai/20 rounded-full">
                    <div className="w-1.5 h-1.5 bg-ai rounded-full"></div>
                    <span className="text-white text-xs font-medium">
                      {course.type === "LANGUAGE" ? t('catalog.languageCourses') : t('catalog.culturalStudies')}
                    </span>
                  </div>
                  <Icons.chevronRight className="w-3 h-3 text-slate-400" />
                  <span className="text-slate-300 text-xs">{course.region}</span>
                </div>
                
                <div className="relative">
                  <h1 className="text-3xl lg:text-4xl font-bold leading-tight text-white">
                    {course.title}
                  </h1>
                  <div className="absolute -bottom-1 left-0 w-16 h-0.5 bg-ai"></div>
                </div>
                
                <p className="text-lg text-slate-300 leading-relaxed max-w-3xl">
                  {course.shortDescription || course.description}
                </p>

                {/* Stats élégantes */}
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-2 bg-white/10 backdrop-blur-sm rounded-lg">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Icons.star
                          key={star}
                          className={`w-3 h-3 ${
                            star <= Math.floor(course.rating || 0)
                              ? "text-warning fill-current"
                              : "text-slate-500"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium text-white ml-1">
                      {course.rating?.toFixed(1)}
                    </span>
                    <span className="text-xs text-slate-400">
                      ({course.totalRatings || course._count.reviews})
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 px-3 py-2 bg-white/10 backdrop-blur-sm rounded-lg">
                    <Icons.users className="w-3 h-3 text-ai" />
                    <span className="text-sm font-medium text-white">
                      {course.enrollmentsCount || course._count.enrollments} students
                    </span>
                  </div>
                  
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    course.level === 'BEGINNER' 
                      ? 'bg-ai/20 text-ai border border-ai/30'
                      : course.level === 'INTERMEDIATE'
                      ? 'bg-warning/20 text-warning border border-warning/30'
                      : 'bg-white/20 text-white border border-white/30'
                  }`}>
                    {getLevelLabel(course.level)}
                  </span>
                </div>

                {/* Instructeur minimaliste */}
                <div className="flex items-center gap-3 p-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                  <div className="relative">
                    <Avatar
                      src={course.creator.avatar}
                      name={`${course.creator.firstName} ${course.creator.lastName}`}
                      size="md"
                    />
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-ai rounded-full border border-slate-900">
                      <div className="w-1 h-1 bg-slate-900 rounded-full m-auto mt-1"></div>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {course.creator.firstName} {course.creator.lastName}
                    </p>
                    <p className="text-xs text-slate-400">{t('catalog.instructor')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar compacte */}
            <div className="lg:col-span-1">
              <div className="sticky top-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 overflow-hidden group relative">
                {/* Hero section avec infos superposées */}
                <div className="relative h-56 bg-gradient-to-br from-slate-900 via-gray-900 to-black overflow-hidden">
                  {/* Image de fond avec overlay */}
                  {course.coverImage && (
                    <>
                      <Image
                        src={course.coverImage}
                        alt={course.title}
                        fill
                        className="object-cover opacity-40 transition-all duration-500 group-hover:opacity-60 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10"></div>
                    </>
                  )}
                  
                  {/* Contenu superposé */}
                  <div className="absolute inset-0 p-6 flex flex-col justify-between">
                    {/* Header avec badges */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${
                            course.level === 'BEGINNER' 
                              ? 'bg-ai'
                              : course.level === 'INTERMEDIATE'
                              ? 'bg-warning'
                              : 'bg-red-500'
                          }`}></div>
                          <span className="text-xs text-white/80 font-medium uppercase tracking-wide">
                            {getLevelLabel(course.level)}
                          </span>
                        </div>
                        
                        {previewLesson && (
                          <div className="flex items-center gap-2 px-3 py-1 bg-ai/20 backdrop-blur-sm rounded-full border border-ai/30">
                            <div className="w-2 h-2 bg-ai rounded-full animate-pulse"></div>
                            <span className="text-xs text-ai font-semibold">Preview Available</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Play button flottant */}
                      {previewLesson && (
                        <button
                          className="w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center transition-all duration-300 hover:bg-white/20 hover:scale-110 group/play"
                          onClick={() => {
                            setSelectedLesson(previewLesson);
                            setShowPreview(true);
                          }}
                        >
                          <Icons.play className="w-4 h-4 text-white ml-0.5 transition-transform group-hover/play:scale-110" />
                        </button>
                      )}
                    </div>
                    
                    {/* Bottom content */}
                    <div className="space-y-4">
                      {/* Stats en ligne */}
                      <div className="flex items-center gap-6 text-white/70">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-white/10 backdrop-blur-sm flex items-center justify-center">
                            <Icons.clock className="w-4 h-4 text-ai" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-white">{getTotalDuration()}</div>
                            <div className="text-xs text-white/60">Duration</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-white/10 backdrop-blur-sm flex items-center justify-center">
                            <Icons.bookOpen className="w-4 h-4 text-warning" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-white">{getTotalLessons()}</div>
                            <div className="text-xs text-white/60">Lessons</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Progress bar visuelle */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-white/60">
                          <span>Course Progress</span>
                          <span>{course.isEnrolled ? '0%' : 'Not Started'}</span>
                        </div>
                        <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                          <div className={`h-full transition-all duration-500 ${
                            course.isEnrolled ? 'w-0 bg-ai' : 'w-0 bg-gray-500'
                          }`}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section d'action épurée */}
                <div className="p-6 bg-white dark:bg-gray-900 space-y-4">
                  {/* Rating et social proof */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Icons.star
                            key={star}
                            className={`w-3 h-3 ${
                              star <= Math.floor(course.rating || 0)
                                ? "text-warning fill-current"
                                : "text-gray-300 dark:text-gray-600"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {course.rating?.toFixed(1)}
                      </span>
                      <span className="text-xs text-gray-500">
                        ({course.totalRatings || course._count.reviews})
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Icons.users className="w-3 h-3" />
                      <span>{course.enrollmentsCount || course._count.enrollments} enrolled</span>
                    </div>
                  </div>
                  
                  {/* Action principale */}
                  {course.isEnrolled ? (
                    <button
                      className="w-full bg-ai hover:bg-ai/90 text-ai-foreground font-semibold py-4 transition-all duration-200 flex items-center justify-center gap-3 group"
                      onClick={() => router.push(`/learning/${course.id}`)}
                    >
                      <Icons.play className="w-5 h-5 transition-transform group-hover:scale-110" />
                      <span>{t('catalog.continue')}</span>
                    </button>
                  ) : (
                    <button
                      className="w-full bg-ai hover:bg-ai/90 text-ai-foreground font-semibold py-4 transition-all duration-200 flex items-center justify-center gap-3 group disabled:opacity-50"
                      disabled={isEnrolling}
                      onClick={handleEnroll}
                    >
                      {isEnrolling ? (
                        <div className="w-5 h-5 border-2 border-ai-foreground/30 border-t-ai-foreground animate-spin" />
                      ) : (
                        <Icons.checkCircle className="w-5 h-5 transition-transform group-hover:scale-110" />
                      )}
                      <span>{t('catalog.enroll')}</span>
                    </button>
                  )}
                  
                  {/* Tags visuels */}
                  {course.tags && course.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {course.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-medium rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contenu principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
              <div className="p-8">
                <h2 className="text-2xl font-bold mb-8 text-black dark:text-white">
                  {t('catalog.aboutCourse')}
                </h2>
                <div className="prose prose-lg prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed">
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({children}) => <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">{children}</h1>,
                      h2: ({children}) => <h2 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">{children}</h2>,
                      h3: ({children}) => <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">{children}</h3>,
                      p: ({children}) => <p className="mb-4 text-gray-700 dark:text-gray-300 leading-relaxed">{children}</p>,
                      ul: ({children}) => <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 dark:text-gray-300">{children}</ul>,
                      ol: ({children}) => <ol className="list-decimal list-inside mb-4 space-y-2 text-gray-700 dark:text-gray-300">{children}</ol>,
                      li: ({children}) => <li className="text-gray-700 dark:text-gray-300">{children}</li>,
                      strong: ({children}) => <strong className="font-semibold text-gray-900 dark:text-white">{children}</strong>,
                      em: ({children}) => <em className="italic text-gray-700 dark:text-gray-300">{children}</em>,
                      blockquote: ({children}) => <blockquote className="border-l-4 border-gray-300 dark:border-gray-700 pl-4 py-2 mb-4 bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 italic">{children}</blockquote>,
                      code: ({children}) => <code className="bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-2 py-1 rounded text-sm font-mono">{children}</code>,
                      pre: ({children}) => <pre className="bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 p-4 rounded-lg mb-4 overflow-x-auto">{children}</pre>
                    }}
                  >
                    {course.description}
                  </ReactMarkdown>
                </div>
              </div>
            </div>

            {/* Contenu du cours */}
            <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
              <div className="p-8">
                <h2 className="text-2xl font-bold mb-8 text-black dark:text-white">
                  {t('catalog.courseContent')}
                </h2>
                
                <div className="mb-8 flex flex-wrap items-center gap-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Icons.folder className="w-5 h-5 text-ai" />
                    <span className="text-gray-700 dark:text-gray-300">{course.modules.length} {t('learning.modules')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Icons.bookOpen className="w-5 h-5 text-warning" />
                    <span className="text-gray-700 dark:text-gray-300">{getTotalLessons()} {t('learning.lessons')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Icons.clock className="w-5 h-5 text-ai" />
                    <span className="text-gray-700 dark:text-gray-300">{getTotalDuration()}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  {course.modules.map((module) => (
                    <div key={module.id} className="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
                      <div className="p-6 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-bold text-lg text-black dark:text-white flex items-center gap-3">
                              <span className="w-8 h-8 bg-ai text-ai-foreground rounded-full flex items-center justify-center text-sm font-bold">
                                {module.order + 1}
                              </span>
                              {module.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 ml-11">
                              {module.lessons.length} {t('learning.lessons')} • {module.lessons.reduce((total, lesson) => total + (lesson.duration || 0), 0)} min
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="divide-y divide-gray-200 dark:divide-gray-800">
                        {module.lessons.map((lesson) => (
                          <div
                            key={lesson.id}
                            className="flex items-center justify-between p-4 bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors group"
                          >
                            <div className="flex items-center gap-3">
                              {getContentIcon(lesson.type)}
                              <div>
                                <p className="font-medium text-sm">
                                  {lesson.title}
                                </p>
                                {lesson.description && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    {lesson.description}
                                  </p>
                                )}
                                {lesson.mediaFiles && lesson.mediaFiles.length > 0 && (
                                  <div className="flex items-center gap-2 mt-2">
                                    <Icons.fileText className="w-3 h-3 text-blue-500" />
                                    <span className="text-xs text-blue-600">
                                      {lesson.mediaFiles.length} {t('learning.files')}
                                    </span>
                                    <div className="flex gap-1">
                                      {lesson.mediaFiles.slice(0, 3).map((media) => (
                                        <div
                                          key={media.id}
                                          className="w-4 h-4 rounded flex items-center justify-center bg-gray-100 dark:bg-gray-800"
                                          title={media.originalName}
                                        >
                                          {media.category === 'IMAGE' ? <Icons.image className="w-2.5 h-2.5 text-gray-600" /> : 
                                           media.category === 'VIDEO' ? <Icons.video className="w-2.5 h-2.5 text-gray-600" /> :
                                           media.category === 'AUDIO' ? <Icons.headphones className="w-2.5 h-2.5 text-gray-600" /> : <Icons.fileText className="w-2.5 h-2.5 text-gray-600" />}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              {isPreviewLesson(lesson.id) && (
                                <Chip size="sm" color="primary" variant="flat">
                                  {t('catalog.free')}
                                </Chip>
                              )}
                              <span className="text-sm text-gray-500">
                                {lesson.duration} min
                              </span>
                              {(course.isEnrolled || isPreviewLesson(lesson.id)) ? (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setSelectedLesson(lesson);
                                    setShowPreview(true);
                                  }}
                                >
                                  <Icons.play className="w-3 h-3" />
                                </Button>
                              ) : (
                                <Icons.lock className="w-4 h-4 text-gray-400" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Instructeur */}
            <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
              <div className="p-8">
                <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">
                  {t('catalog.instructor')}
                </h2>
                <div className="flex items-start gap-6 p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div className="relative">
                    <Avatar
                      src={course.creator.avatar}
                      name={`${course.creator.firstName} ${course.creator.lastName}`}
                      size="lg"
                      className="ring-2 ring-ai/30 shadow-lg"
                    />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-ai rounded-full border-2 border-white dark:border-gray-900"></div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-black dark:text-white">
                      {course.creator.firstName} {course.creator.lastName}
                    </h3>
                    <p className="text-ai font-semibold text-sm mb-3">{t('catalog.instructor')}</p>
                    {course.creator.bio && (
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                        {course.creator.bio}
                      </p>
                    )}
                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                        <Icons.star className="w-4 h-4 text-warning fill-current" />
                        <span className="font-medium text-gray-700 dark:text-gray-300">{course.rating?.toFixed(1)} {t('course.reviews')}</span>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                        <Icons.users className="w-4 h-4 text-ai" />
                        <span className="font-medium text-gray-700 dark:text-gray-300">{course._count.enrollments} students</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar recommandations */}
          <div className="lg:col-span-1">
            {/* Cours similaires */}
            <div className="border border-gray-200 dark:border-gray-800 bg-white dark:bg-black rounded-2xl sticky top-4 overflow-hidden">
              <div className="p-8">
                <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">
                  {t('catalog.similarCourses')}
                </h3>
                <div className="space-y-4">
                  {/* Placeholder pour cours similaires */}
                  <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 text-center">
                    <div className="w-12 h-12 bg-ai/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icons.bookOpen className="w-6 h-6 text-ai" />
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                      More courses by {course.creator.firstName} coming soon...
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Preview */}
      {showPreview && selectedLesson && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowPreview(false);
              setSelectedLesson(null);
            }
          }}
        >
          <div className="bg-white dark:bg-black rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto border border-gray-200 dark:border-gray-800">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <h3 className="text-lg font-medium text-black dark:text-white">
                {t('catalog.preview')}: {selectedLesson.title}
              </h3>
              <Button
                variant="ghost"
                size="sm"
                className="hover:bg-gray-100 dark:hover:bg-gray-900 p-2"
                onClick={() => {
                  setShowPreview(false);
                  setSelectedLesson(null);
                }}
              >
                <Icons.close className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-6">
              <div className="aspect-video bg-gray-100 dark:bg-gray-900 rounded-lg flex items-center justify-center mb-6">
                {selectedLesson.mediaFiles?.find(m => m.category === 'VIDEO') ? (
                  <video
                    controls
                    className="w-full h-full rounded-lg"
                    src={selectedLesson.mediaFiles.find(m => m.category === 'VIDEO')?.url}
                  >
                    {t('learning.videoNotSupported')}
                  </video>
                ) : (
                  <div className="text-center">
                    <Icons.video className="w-16 h-16 text-gray-400 mb-2" />
                    <p className="text-gray-500">{t('catalog.previewContent')}</p>
                  </div>
                )}
              </div>
              <div className="space-y-4">
                {selectedLesson.description && (
                  <div>
                    <h4 className="font-medium mb-2 text-black dark:text-white">{selectedLesson.title}</h4>
                    <p className="text-gray-600 dark:text-gray-400">
                      {selectedLesson.description}
                    </p>
                  </div>
                )}
                {selectedLesson.mediaFiles && selectedLesson.mediaFiles.length > 0 && (
                  <div>
                    <h5 className="font-medium text-black dark:text-white mb-2">{t('learning.resources')}:</h5>
                    <div className="space-y-1">
                      {selectedLesson.mediaFiles.map((media) => (
                        <div key={media.id} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <div className="w-5 h-5 rounded flex items-center justify-center bg-gray-100 dark:bg-gray-800">
                            {media.category === 'IMAGE' ? <Icons.image className="w-3 h-3 text-gray-600" /> : 
                             media.category === 'VIDEO' ? <Icons.video className="w-3 h-3 text-gray-600" /> :
                             media.category === 'AUDIO' ? <Icons.headphones className="w-3 h-3 text-gray-600" /> : <Icons.fileText className="w-3 h-3 text-gray-600" />}
                          </div>
                          <span>{media.originalName}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}