"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Card, CardBody } from "@heroui/card";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Chip } from "@heroui/chip";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { useAuth } from "@/contexts/auth-context";
import { useCourseDrawer } from "@/contexts/course-drawer-context";

// ========================================
// TYPES
// ========================================

interface Course {
  id: string;
  title: string;
  description: string;
  status: "DRAFT" | "PUBLISHED";
  courseType: string;
  targetLanguage: string;
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  _count: {
    modules: number;
    enrollments: number;
    reviews: number;
  };
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  
  const { user } = useAuth();
  const router = useRouter();
  const t = useTranslations();
  const { openDrawer } = useCourseDrawer();

  // Check permissions
  useEffect(() => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    if (!["CREATOR", "ADMIN"].includes(user.role || "")) {
      router.push("/");
      return;
    }
  }, [user, router]);

  useEffect(() => {
    if (user && ["CREATOR", "ADMIN"].includes(user.role || "")) {
      loadCourses();
    }
  }, [user, currentPage, searchQuery, statusFilter]);

  const loadCourses = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "12"
      });

      const response = await fetch(`/api/v1/studio/courses?${params}`, {
        credentials: "include"
      });
      
      if (!response.ok) {
        throw new Error("Erreur lors du chargement des cours");
      }

      const data = await response.json();
      setCourses(data.courses || []);
      setPagination(data.pagination);
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || course.status.toLowerCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PUBLISHED":
        return "success";
      case "DRAFT":
        return "default";
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PUBLISHED":
        return "Publié";
      case "DRAFT":
        return "Brouillon";
      default:
        return status;
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case "BEGINNER":
        return "Débutant";
      case "INTERMEDIATE":
        return "Intermédiaire";
      case "ADVANCED":
        return "Avancé";
      default:
        return difficulty;
    }
  };

  if (!user || !["CREATOR", "ADMIN"].includes(user.role || "")) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#0E0E13]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-light text-black dark:text-white tracking-tight">
              Mes cours
            </h1>
            <p className="text-gray-500 dark:text-[#71717A] font-light mt-1">
              Gérez et organisez tous vos cours
            </p>
          </div>
          <Button
            variant="primary"
            startContent={<Icons.plus className="w-4 h-4" />}
            onClick={() => openDrawer("create")}
          >
            {t("studio.createCourse")}
          </Button>
        </div>

        {/* Filtres et recherche */}
        <Card className="mb-6 border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
          <CardBody className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Rechercher un cours..."
                  value={searchQuery}
                  onValueChange={setSearchQuery}
                  startContent={<Icons.search className="w-4 h-4 text-gray-400" />}
                  classNames={{
                    inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
                  }}
                />
              </div>
              <div className="w-full md:w-48">
                <Select
                  label="Statut"
                  selectedKeys={[statusFilter]}
                  onSelectionChange={(keys) => setStatusFilter(Array.from(keys)[0] as string)}
                  classNames={{
                    trigger: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
                  }}
                >
                  <SelectItem key="all">Tous</SelectItem>
                  <SelectItem key="published">Publiés</SelectItem>
                  <SelectItem key="draft">Brouillons</SelectItem>
                </Select>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Grille de cours */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
                <div className="aspect-video bg-gray-200 dark:bg-[#18181B] rounded-t-lg" />
                <CardBody className="p-4">
                  <div className="h-5 bg-gray-200 dark:bg-[#27272A] rounded mb-2" />
                  <div className="h-4 bg-gray-200 dark:bg-[#27272A] rounded mb-4" />
                  <div className="flex justify-between items-center">
                    <div className="h-4 bg-gray-200 dark:bg-[#27272A] rounded w-16" />
                    <div className="h-6 bg-gray-200 dark:bg-[#27272A] rounded w-20" />
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        ) : filteredCourses.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <Card
                  key={course.id}
                  isPressable
                  onPress={() => router.push(`/studio/courses/${course.id}`)}
                  className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:shadow-lg transition-all group cursor-pointer"
                >
                  {/* Image du cours */}
                  <div className="aspect-video bg-gray-100 dark:bg-[#18181B] rounded-t-lg flex items-center justify-center relative overflow-hidden">
                    {course.imageUrl ? (
                      <img
                        src={course.imageUrl}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <Icons.image className="w-12 h-12 text-gray-400" />
                    )}
                    
                    {/* Status badge */}
                    <div className="absolute top-3 right-3">
                      <div className="px-2 py-1 text-xs font-light rounded-full bg-gray-100 dark:bg-[#27272A] text-gray-500 dark:text-[#71717A]">
                        {getStatusLabel(course.status)}
                      </div>
                    </div>
                  </div>

                  <CardBody className="p-4">
                    <div className="mb-2">
                      <h3 className="font-light tracking-tight text-black dark:text-white line-clamp-1 mb-1">
                        {course.title}
                      </h3>
                      <p className="text-sm font-light text-gray-500 dark:text-[#71717A] line-clamp-2">
                        {course.description}
                      </p>
                    </div>

                    {/* Métadonnées */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="px-2 py-1 text-xs font-light rounded-full bg-gray-100 dark:bg-[#27272A] text-gray-500 dark:text-[#71717A]">
                        {course.targetLanguage}
                      </div>
                      <div className="px-2 py-1 text-xs font-light rounded-full bg-gray-100 dark:bg-[#27272A] text-gray-500 dark:text-[#71717A]">
                        {getDifficultyLabel(course.difficulty)}
                      </div>
                    </div>

                    {/* Statistiques */}
                    <div className="flex items-center justify-between text-xs font-light text-gray-500 dark:text-[#71717A] mb-3">
                      <span>{course._count.modules} modules</span>
                      <span>{course._count.enrollments} étudiants</span>
                      <span>
                        {course._count.reviews > 0 ? `${course._count.reviews} avis` : "Aucun avis"}
                      </span>
                    </div>

                    {/* Date de modification */}
                    <p className="text-xs font-light text-gray-500 dark:text-[#71717A]">
                      Modifié le {formatDate(course.updatedAt)}
                    </p>
                  </CardBody>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
              <div className="flex justify-center items-center space-x-4 mt-8">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  startContent={<Icons.chevronLeft className="w-4 h-4" />}
                >
                  Précédent
                </Button>
                
                <span className="font-light text-gray-500 dark:text-[#71717A]">
                  Page {currentPage} sur {pagination.pages}
                </span>
                
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === pagination.pages}
                  endContent={<Icons.chevronRight className="w-4 h-4" />}
                >
                  Suivant
                </Button>
              </div>
            )}
          </>
        ) : (
          <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
            <CardBody className="p-12 text-center">
              <Icons.bookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-light text-black dark:text-white mb-2 tracking-tight">
                {searchQuery || statusFilter !== "all" 
                  ? "Aucun cours trouvé" 
                  : "Aucun cours pour le moment"
                }
              </h3>
              <p className="text-gray-500 dark:text-[#71717A] font-light mb-6">
                {searchQuery || statusFilter !== "all"
                  ? "Essayez de modifier vos filtres de recherche."
                  : "Créez votre premier cours et commencez à partager vos connaissances."
                }
              </p>
              {(!searchQuery && statusFilter === "all") && (
                <Button
                  variant="primary"
                  startContent={<Icons.plus className="w-4 h-4" />}
                  onClick={() => openDrawer("create")}
                >
                  {t("studio.createCourse")}
                </Button>
              )}
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}