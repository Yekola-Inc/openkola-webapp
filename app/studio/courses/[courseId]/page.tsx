"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Switch } from "@heroui/switch";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { useAuth } from "@/contexts/auth-context";
import { useCourseDrawer } from "@/contexts/course-drawer-context";
import { ModuleManager } from "@/shared/components/studio/module-manager";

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
  status: "DRAFT" | "PUBLISHED";
  coverImage?: string;
  thumbnail?: string;
  isPublic: boolean;
  isFree: boolean;
  publishedAt?: string;
  creator: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
  };
  modules: Module[];
  _count: {
    enrollments: number;
    reviews: number;
  };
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
  isPreview?: boolean;
}


// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function CourseEditPage() {
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId as string;
  const t = useTranslations();
  const { openDrawer } = useCourseDrawer();

  // Load le cours
  useEffect(() => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    if (!["CREATOR", "ADMIN"].includes(user.role || "")) {
      router.push("/");
      return;
    }

    if (courseId) {
      loadCourse();
    }
  }, [user, courseId, router]);

  const loadCourse = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`/api/v1/studio/courses/${courseId}`, {
        credentials: "include" // Include cookies for authentication
      });
      
      console.log("Course API response status:", response.status);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Course API error:", response.status, errorData);
        
        if (response.status === 404) {
          throw new Error(errorData.error || "Cours non trouvé");
        }
        if (response.status === 401) {
          throw new Error("Non authentifié - veuillez vous reconnecter");
        }
        if (response.status === 403) {
          throw new Error("Accès non autorisé à ce cours");
        }
        throw new Error(errorData.error || `Erreur ${response.status} lors du chargement du cours`);
      }

      const courseData = await response.json();
      setCourse(courseData);
    } catch (error: any) {
      console.error("Erreur:", error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };


  const togglePublishStatus = async () => {
    if (!course) return;

    try {
      setIsPublishing(true);
      setError(null);

      const endpoint = course.status === "PUBLISHED" ? "publish" : "publish";
      const method = course.status === "PUBLISHED" ? "DELETE" : "POST";

      const response = await fetch(`/api/v1/studio/courses/${courseId}/${endpoint}`, {
        method,
        credentials: "include"
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de la publication");
      }

      // Recharger le cours
      await loadCourse();
    } catch (error: any) {
      console.error("Erreur:", error);
      setError(error.message);
    } finally {
      setIsPublishing(false);
    }
  };

  const deleteCourse = async () => {
    if (!course) return;
    
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce cours ? Cette action est irréversible.")) {
      return;
    }

    try {
      const response = await fetch(`/api/v1/studio/courses/${courseId}`, {
        method: "DELETE",
        credentials: "include"
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de la suppression");
      }

      router.push("/studio/courses");
    } catch (error: any) {
      console.error("Erreur:", error);
      setError(error.message);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  if (!user || !["CREATOR", "ADMIN"].includes(user.role || "")) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0E0E13]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 dark:bg-[#27272A] rounded w-1/3" />
            <div className="h-4 bg-gray-200 dark:bg-[#27272A] rounded w-1/2" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-96 bg-gray-200 dark:bg-[#27272A] rounded" />
                <div className="h-64 bg-gray-200 dark:bg-[#27272A] rounded" />
              </div>
              <div className="h-96 bg-gray-200 dark:bg-[#27272A] rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !course) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0E0E13]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
            <CardBody className="p-8 text-center">
              <Icons.warning className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-light tracking-tight text-black dark:text-white mb-2">
                Erreur
              </h3>
              <p className="text-gray-600 dark:text-[#71717A] font-light mb-4">{error}</p>
              <Button
                variant="outline"
                onClick={() => router.push("/studio/courses")}
              >
                Retour aux cours
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>
    );
  }

  if (!course) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#0E0E13]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête avec actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => router.push("/studio/courses")}
              startContent={<Icons.chevronLeft className="w-4 h-4" />}
            >
              Mes cours
            </Button>
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-light text-black dark:text-white tracking-tight">
                  {course.title}
                </h1>
                <div className="px-2 py-1 text-xs font-light rounded bg-gray-100 dark:bg-[#27272A] text-gray-600 dark:text-[#71717A]">
                  {course.status === "PUBLISHED" ? "Publié" : "Brouillon"}
                </div>
              </div>
              <p className="text-gray-500 dark:text-[#71717A] font-light mt-1">
                {course.status === "PUBLISHED" && course.publishedAt
                  ? `Publié le ${formatDate(course.publishedAt)}`
                  : "Brouillon in progress d'édition"
                }
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={() => openDrawer("edit", {
                title: course.title,
                description: course.description,
                shortDescription: course.shortDescription,
                type: course.type as any,
                languageTaught: course.languageTaught,
                level: course.level as any,
                region: course.region,
                tags: course.tags,
                isFree: course.isFree,
                isPublic: course.isPublic,
              }, course.id)}
              startContent={<Icons.edit className="w-4 h-4" />}
            >
              Modifier
            </Button>
            
            <Button
              variant={course.status === "PUBLISHED" ? "outline" : "primary"}
              onClick={togglePublishStatus}
              isLoading={isPublishing}
              startContent={
                !isPublishing ? (
                  course.status === "PUBLISHED" 
                    ? <Icons.eye className="w-4 h-4" />
                    : <Icons.send className="w-4 h-4" />
                ) : undefined
              }
            >
              {isPublishing 
                ? "Traitement..." 
                : course.status === "PUBLISHED" 
                  ? "Dépublier" 
                  : "Publier"
              }
            </Button>
          </div>
        </div>

        {/* Message d'erreur */}
        {error && (
          <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] mb-6">
            <CardBody className="p-4">
              <div className="flex items-center space-x-2 text-gray-600 dark:text-[#71717A]">
                <Icons.warning className="w-5 h-5 flex-shrink-0" />
                <span className="font-light">{error}</span>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Contenu principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Colonne principale - Vue du cours et modules */}
          <div className="lg:col-span-2 space-y-6">
            {/* Aperçu du cours */}
            <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
              <CardHeader className="pb-3">
                <h2 className="text-xl font-light text-black dark:text-white tracking-tight">
                  Aperçu du cours
                </h2>
              </CardHeader>
              <CardBody className="pt-0 space-y-4">
                <div>
                  <h3 className="font-light text-black dark:text-white mb-2 tracking-tight">
                    {course.title}
                  </h3>
                  <p className="text-gray-500 dark:text-[#71717A] font-light">
                    {course.description}
                  </p>
                  {course.shortDescription && (
                    <p className="text-sm text-gray-500 dark:text-[#71717A] font-light mt-2">
                      {course.shortDescription}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <div className="px-2 py-1 text-xs font-light rounded bg-gray-100 dark:bg-[#27272A] text-gray-600 dark:text-[#71717A]">
                    {course.type}
                  </div>
                  <div className="px-2 py-1 text-xs font-light rounded bg-gray-100 dark:bg-[#27272A] text-gray-600 dark:text-[#71717A]">
                    {course.languageTaught}
                  </div>
                  <div className="px-2 py-1 text-xs font-light rounded bg-gray-100 dark:bg-[#27272A] text-gray-600 dark:text-[#71717A]">
                    {course.level}
                  </div>
                  {course.region && (
                    <div className="px-2 py-1 text-xs font-light rounded bg-gray-100 dark:bg-[#27272A] text-gray-600 dark:text-[#71717A]">
                      {course.region}
                    </div>
                  )}
                  <div className="px-2 py-1 text-xs font-light rounded bg-gray-100 dark:bg-[#27272A] text-gray-600 dark:text-[#71717A]">
                    {course.isFree ? "Gratuit" : "Payant"}
                  </div>
                  <div className="px-2 py-1 text-xs font-light rounded bg-gray-100 dark:bg-[#27272A] text-gray-600 dark:text-[#71717A]">
                    {course.isPublic ? "Public" : "Privé"}
                  </div>
                </div>

                {course.tags && Array.isArray(course.tags) && course.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {course.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 text-xs bg-gray-100 dark:bg-[#27272A] text-gray-500 dark:text-[#71717A] rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Gestionnaire de modules */}
            <ModuleManager
              courseId={courseId}
              modules={course.modules}
              onModulesChange={(modules) => setCourse(prev => prev ? { ...prev, modules } : null)}
              isEditable={true}
            />
          </div>

          {/* Sidebar - Statistiques et actions */}
          <div className="space-y-6">
            {/* Statistiques */}
            <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
              <CardHeader className="pb-3">
                <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
                  Statistiques
                </h3>
              </CardHeader>
              <CardBody className="pt-0 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-light text-gray-500 dark:text-[#71717A]">
                    Modules
                  </span>
                  <span className="font-light tracking-tight text-black dark:text-white">
                    {course.modules.length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-light text-gray-500 dark:text-[#71717A]">
                    Leçons
                  </span>
                  <span className="font-light tracking-tight text-black dark:text-white">
                    {course.modules.reduce((total, module) => total + module.lessons.length, 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-light text-gray-500 dark:text-[#71717A]">
                    Étudiants inscrits
                  </span>
                  <span className="font-light tracking-tight text-black dark:text-white">
                    {course._count.enrollments}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-light text-gray-500 dark:text-[#71717A]">
                    Avis
                  </span>
                  <span className="font-light tracking-tight text-black dark:text-white">
                    {course._count.reviews}
                  </span>
                </div>
              </CardBody>
            </Card>

            {/* Actions rapides */}
            <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
              <CardHeader className="pb-3">
                <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
                  Actions
                </h3>
              </CardHeader>
              <CardBody className="pt-0 space-y-3">
                {/* <Button
                  variant="outline"
                  className="w-full justify-start"
                  startContent={<Icons.plus className="w-4 h-4" />}
                  onClick={() => router.push(`/studio/courses/${courseId}/modules/new`)}
                >
                  Ajouter un module
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  startContent={<Icons.image className="w-4 h-4" />}
                >
                  Changer l'image
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  startContent={<Icons.eye className="w-4 h-4" />}
                  onClick={() => router.push(`/courses/${course.id}`)}
                >
                  Prévisualiser
                </Button> */}
                
                <Button
                  variant="outline"
                  className="w-full justify-start text-gray-600 dark:text-[#71717A] hover:text-black dark:hover:text-white"
                  startContent={<Icons.delete className="w-4 h-4" />}
                  onClick={deleteCourse}
                >
                  Delete Course
                </Button>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}