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
      loadCourse();
    }
  }, [user, courseId]);

  const loadCourse = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/catalog/courses/${courseId}`, {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setCourse(data);
      } else {
        router.push("/catalog");
      }
    } catch (error) {
      console.error("Erreur chargement cours:", error);
      router.push("/catalog");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!course) return;
    
    setIsEnrolling(true);
    try {
      const response = await fetch(`/api/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ courseId: course.id })
      });

      if (response.ok) {
        setCourse({ ...course, isEnrolled: true });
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
      {/* Hero Section avec Preview Vidéo */}
      <div className="bg-black text-white border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Informations principales */}
            <div className="lg:col-span-2 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <span>{course.type === "LANGUAGE" ? t('catalog.languageCourses') : t('catalog.culturalStudies')}</span>
                  <span>•</span>
                  <span>{course.region}</span>
                </div>
                
                <h1 className="text-3xl lg:text-4xl font-bold leading-tight">
                  {course.title}
                </h1>
                
                <p className="text-lg text-gray-300 leading-relaxed">
                  {course.shortDescription || course.description}
                </p>

                {/* Ratings et stats */}
                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Icons.star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= Math.floor(course.rating || 0)
                              ? "text-yellow-400 fill-current"
                              : "text-gray-600"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-yellow-400 font-semibold">
                      {course.rating?.toFixed(1)}
                    </span>
                    <span className="text-gray-300">
                      ({course.totalRatings || course._count.reviews} {t('community.reviews')})
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Icons.users className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-300">
                      {course.enrollmentsCount || course._count.enrollments} {t('profile.coursesFollowed')}
                    </span>
                  </div>
                  
                  <Chip
                    color={getLevelColor(course.level)}
                    variant="flat"
                    size="sm"
                  >
                    {getLevelLabel(course.level)}
                  </Chip>
                </div>

                {/* Instructeur */}
                <div className="flex items-center gap-3 p-4 bg-gray-800 rounded-lg">
                  <Avatar
                    src={course.creator.avatar}
                    name={`${course.creator.firstName} ${course.creator.lastName}`}
                    size="md"
                  />
                  <div>
                    <p className="font-semibold">
                      {course.creator.firstName} {course.creator.lastName}
                    </p>
                    <p className="text-sm text-gray-400">{t('catalog.instructor')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar avec preview et inscription */}
            <div className="lg:col-span-1">
              <Card className="sticky top-4 border border-gray-200 dark:border-gray-800 bg-white dark:bg-black">
                <CardBody className="p-0">
                  {/* Preview Video/Image */}
                  <div className="relative aspect-video bg-black rounded-t-lg overflow-hidden">
                    {course.coverImage ? (
                      <Image
                        src={course.coverImage}
                        alt={course.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Icons.play className="w-16 h-16 text-gray-400" />
                      </div>
                    )}
                    
                    {/* Play Button Overlay */}
                    {previewLesson && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center hover:bg-black/30 transition-colors">
                        <Button
                          size="lg"
                          className="bg-white text-black hover:bg-gray-100 border-0 font-medium"
                          onClick={() => {
                            setSelectedLesson(previewLesson);
                            setShowPreview(true);
                          }}
                        >
                          <Icons.play className="w-6 h-6 text-black mr-2" />
                          {t('catalog.preview')}
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Pricing et actions */}
                  <div className="p-6 space-y-6">
                    <div className="text-center">
                      {course.isFree ? (
                        <div className="text-2xl font-bold text-green-600">
                          {t('catalog.free')}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="text-2xl font-bold">29€</div>
                          <div className="text-sm text-gray-500 line-through">49€</div>
                        </div>
                      )}
                    </div>

                    {course.isEnrolled ? (
                      <Button
                        variant="primary"
                        size="lg"
                        className="w-full bg-black hover:bg-gray-800 text-white font-medium border-0"
                        onClick={() => router.push(`/learning/${course.id}`)}
                      >
                        <Icons.play className="w-4 h-4 mr-2" />
                        {t('catalog.continue')}
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="lg"
                        className="w-full bg-black hover:bg-gray-800 text-white font-medium border-0"
                        isLoading={isEnrolling}
                        onClick={handleEnroll}
                      >
                        {course.isFree ? (
                          <>
                            <Icons.checkCircle className="w-4 h-4 mr-2" />
                            {t('catalog.enroll')}
                          </>
                        ) : (
                          <>
                            <Icons.plus className="w-4 h-4 mr-2" />
                            {t('catalog.enroll')}
                          </>
                        )}
                      </Button>
                    )}

                    {previewLesson && !course.isEnrolled && (
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900 font-medium"
                        onClick={() => {
                          setSelectedLesson(previewLesson);
                          setShowPreview(true);
                        }}
                      >
                        <Icons.play className="w-4 h-4 mr-2" />
                        {t('catalog.preview')}
                      </Button>
                    )}

                    {/* Infos rapides */}
                    <div className="space-y-0 pt-6 border-t border-gray-200 dark:border-gray-800">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-900">
                          <div className="flex items-center gap-3">
                            <Icons.clock className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">{t('learning.totalDuration')}</span>
                          </div>
                          <span className="text-sm font-medium text-black dark:text-white">{getTotalDuration()}</span>
                        </div>
                        
                        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-900">
                          <div className="flex items-center gap-3">
                            <Icons.bookOpen className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">{t('learning.lessons')}</span>
                          </div>
                          <span className="text-sm font-medium text-black dark:text-white">{getTotalLessons()}</span>
                        </div>
                        
                        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-900">
                          <div className="flex items-center gap-3">
                            <Icons.trendingUp className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">{t('catalog.level')}</span>
                          </div>
                          <span className="text-sm font-medium text-black dark:text-white">{getLevelLabel(course.level)}</span>
                        </div>
                        
                        <div className="flex items-center justify-between py-3">
                          <div className="flex items-center gap-3">
                            <Icons.languages className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">{t('catalog.language')}</span>
                          </div>
                          <span className="text-sm font-medium text-black dark:text-white">{course.languageTaught}</span>
                        </div>
                      </div>
                    </div>

                    {/* Tags */}
                    {course.tags && course.tags.length > 0 && (
                      <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
                        <div className="flex flex-wrap gap-2">
                          {course.tags.slice(0, 4).map((tag, index) => (
                            <span
                              key={index}
                              className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300 rounded-md"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardBody>
              </Card>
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
            <Card className="border border-gray-200 dark:border-gray-800 bg-white dark:bg-black">
              <CardBody className="p-6">
                <h2 className="text-xl font-semibold mb-4 text-black dark:text-white">{t('catalog.aboutCourse')}</h2>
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
              </CardBody>
            </Card>

            {/* Contenu du cours */}
            <Card className="border border-gray-200 dark:border-gray-800 bg-white dark:bg-black">
              <CardBody className="p-6">
                <h2 className="text-xl font-semibold mb-6 text-black dark:text-white">{t('catalog.courseContent')}</h2>
                
                <div className="mb-6 flex flex-wrap items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <Icons.folder className="w-4 h-4" />
                    <span>{course.modules.length} {t('learning.modules')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icons.bookOpen className="w-4 h-4" />
                    <span>{getTotalLessons()} {t('learning.lessons')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icons.clock className="w-4 h-4" />
                    <span>{getTotalDuration()}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  {course.modules.map((module) => (
                    <div key={module.id} className="border border-gray-200 dark:border-gray-800">
                      <div className="p-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-medium text-black dark:text-white">
                              {module.order + 1}. {module.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {module.lessons.length} {t('learning.lessons')} • {module.lessons.reduce((total, lesson) => total + (lesson.duration || 0), 0)} min
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="divide-y divide-gray-200 dark:divide-gray-800">
                        {module.lessons.map((lesson) => (
                          <div
                            key={lesson.id}
                            className="flex items-center justify-between p-4 bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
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
                                        <span
                                          key={media.id}
                                          className="text-xs"
                                          title={media.originalName}
                                        >
                                          {media.category === 'IMAGE' ? '🖼️' : 
                                           media.category === 'VIDEO' ? '🎥' :
                                           media.category === 'AUDIO' ? '🎵' : '📄'}
                                        </span>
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
              </CardBody>
            </Card>

            {/* Instructeur */}
            <Card className="border border-gray-200 dark:border-gray-800 bg-white dark:bg-black">
              <CardBody className="p-6">
                <h2 className="text-xl font-semibold mb-4 text-black dark:text-white">{t('catalog.instructor')}</h2>
                <div className="flex items-start gap-4">
                  <Avatar
                    src={course.creator.avatar}
                    name={`${course.creator.firstName} ${course.creator.lastName}`}
                    size="lg"
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">
                      {course.creator.firstName} {course.creator.lastName}
                    </h3>
                    {course.creator.bio && (
                      <p className="text-gray-600 dark:text-gray-400 mt-2">
                        {course.creator.bio}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Icons.star className="w-4 h-4" />
                        <span>{course.rating?.toFixed(1)} {t('community.reviews')}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Icons.users className="w-4 h-4" />
                        <span>{course._count.enrollments} {t('profile.coursesFollowed')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Sidebar recommandations */}
          <div className="lg:col-span-1">
            {/* Cours similaires */}
            <Card className="shadow-sm border border-gray-200 dark:border-gray-800 sticky top-4">
              <CardBody className="p-6">
                <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">{t('catalog.similarCourses')}</h3>
                <div className="space-y-4">
                  {/* Placeholder pour cours similaires */}
                  <div className="text-sm text-gray-500">
                    {t('catalog.otherCourses')} {course.creator.firstName}...
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>

      {/* Modal Preview */}
      {showPreview && selectedLesson && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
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
                          <span>
                            {media.category === 'IMAGE' ? '🖼️' : 
                             media.category === 'VIDEO' ? '🎥' :
                             media.category === 'AUDIO' ? '🎵' : '📄'}
                          </span>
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