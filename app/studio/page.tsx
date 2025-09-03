"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { useAuth } from "@/contexts/auth-context";
import { useCourseDrawer } from "@/contexts/course-drawer-context";

// ========================================
// TYPES
// ========================================

interface StudioStats {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  totalStudents: number;
  totalRevenue: number;
  averageRating: number;
}

interface Course {
  id: string;
  title: string;
  status: "DRAFT" | "PUBLISHED";
  imageUrl?: string;
  updatedAt: string;
  _count: {
    modules: number;
    enrollments: number;
    reviews: number;
  };
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function StudioPage() {
  const [stats, setStats] = useState<StudioStats | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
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

    loadDashboardData();
  }, [user, router]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Load statistics and courses in parallel
      const [statsResponse, coursesResponse] = await Promise.all([
        fetch("/api/v1/studio/stats", { credentials: "include" }),
        fetch("/api/v1/studio/courses?limit=6", { credentials: "include" })
      ]);

      if (!statsResponse.ok || !coursesResponse.ok) {
        throw new Error("Erreur lors du chargement des données");
      }

      const [statsData, coursesData] = await Promise.all([
        statsResponse.json(),
        coursesResponse.json()
      ]);

      setStats(statsData);
      setCourses(coursesData.courses || []);
    } catch (error: any) {
      console.error("Erreur dashboard:", error);
      setError(error.message || "Erreur lors du chargement");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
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
              {t("studio.title")}
            </h1>
            <p className="text-gray-500 dark:text-[#71717A] font-light mt-1">
              {t("studio.description")}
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

        {/* Statistiques */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="animate-pulse border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
                <CardBody className="p-6">
                  <div className="h-4 bg-gray-200 dark:bg-[#27272A] rounded mb-2" />
                  <div className="h-8 bg-gray-200 dark:bg-[#27272A] rounded mb-1" />
                  <div className="h-3 bg-gray-200 dark:bg-[#27272A] rounded w-3/4" />
                </CardBody>
              </Card>
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:shadow-lg transition-shadow">
              <CardBody className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-[#71717A] uppercase tracking-wider">
                      {t("studio.stats.totalCourses")}
                    </p>
                    <p className="text-2xl font-light text-black dark:text-white">
                      {stats.totalCourses}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-gray-100 dark:bg-[#27272A] rounded-lg flex items-center justify-center">
                    <Icons.bookOpen className="w-5 h-5 text-black dark:text-white" />
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:shadow-lg transition-shadow">
              <CardBody className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-[#71717A] uppercase tracking-wider">
                      {t("studio.stats.publishedCourses")}
                    </p>
                    <p className="text-2xl font-light text-black dark:text-white">
                      {stats.publishedCourses}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-gray-100 dark:bg-[#27272A] rounded-lg flex items-center justify-center">
                    <Icons.checkCircle className="w-5 h-5 text-black dark:text-white" />
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:shadow-lg transition-shadow">
              <CardBody className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-[#71717A] uppercase tracking-wider">
                      {t("studio.stats.students")}
                    </p>
                    <p className="text-2xl font-light text-black dark:text-white">
                      {stats.totalStudents}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-gray-100 dark:bg-[#27272A] rounded-lg flex items-center justify-center">
                    <Icons.users className="w-5 h-5 text-black dark:text-white" />
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:shadow-lg transition-shadow">
              <CardBody className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-[#71717A] uppercase tracking-wider">
                      {t("studio.stats.averageRating")}
                    </p>
                    <p className="text-2xl font-light text-black dark:text-white">
                      {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : "—"}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-gray-100 dark:bg-[#27272A] rounded-lg flex items-center justify-center">
                    <Icons.star className="w-5 h-5 text-black dark:text-white" />
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        ) : null}

        {/* Mes cours récents */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-light text-black dark:text-white tracking-tight">
              {t("studio.recentCourses")}
            </h2>
            <Button
              variant="outline"
              onClick={() => router.push("/studio/courses")}
            >
              {t("studio.viewAllCourses")}
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
                  <div className="aspect-video bg-gray-200 dark:bg-[#18181B] rounded-t-lg" />
                  <CardBody className="p-4">
                    <div className="h-4 bg-gray-200 dark:bg-[#27272A] rounded mb-2" />
                    <div className="h-3 bg-gray-200 dark:bg-[#27272A] rounded mb-4" />
                    <div className="flex justify-between items-center">
                      <div className="h-3 bg-gray-200 dark:bg-[#27272A] rounded w-16" />
                      <div className="h-3 bg-gray-200 dark:bg-[#27272A] rounded w-20" />
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          ) : courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <Card
                  key={course.id}
                  isPressable
                  onPress={() => router.push(`/studio/courses/${course.id}`)}
                  className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:shadow-lg transition-all group"
                >
                  <div className="aspect-video bg-gray-100 dark:bg-[#18181B] rounded-t-lg flex items-center justify-center">
                    {course.imageUrl ? (
                      <img
                        src={course.imageUrl}
                        alt={course.title}
                        className="w-full h-full object-cover rounded-t-lg group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <Icons.image className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  <CardBody className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-light tracking-tight text-black dark:text-white line-clamp-1">
                        {course.title}
                      </h3>
                      <div className="px-2 py-1 text-xs font-light rounded-full bg-gray-100 dark:bg-[#27272A] text-gray-500 dark:text-[#71717A]">
                        {course.status === "PUBLISHED" ? t("studio.courseStatus.published") : t("studio.courseStatus.draft")}
                      </div>
                    </div>
                    
                    <p className="text-sm font-light text-gray-500 dark:text-[#71717A] mb-3">
                      {t("studio.courseInfo.lastModified")} {formatDate(course.updatedAt)}
                    </p>
                    
                    <div className="flex items-center justify-between text-sm font-light text-gray-500 dark:text-[#71717A]">
                      <span>{course._count.modules} {t("studio.courseInfo.modules")}</span>
                      <span>{course._count.enrollments} {t("studio.courseInfo.students")}</span>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
              <CardBody className="p-12 text-center">
                <Icons.bookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-light tracking-tight text-black dark:text-white mb-2">
                  {t("studio.noCourses")}
                </h3>
                <p className="text-gray-500 dark:text-[#71717A] font-light mb-6">
                  {t("studio.noCoursesDescription")}
                </p>
                <Button
                  variant="primary"
                  startContent={<Icons.plus className="w-4 h-4" />}
                  onClick={() => openDrawer("create")}
                >
                  {t("studio.createCourse")}
                </Button>
              </CardBody>
            </Card>
          )}
        </div>

        {/* Actions rapides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card
            isPressable
            onPress={() => openDrawer("create")}
            className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:shadow-lg transition-shadow cursor-pointer"
          >
            <CardBody className="p-6 text-center">
              <div className="w-12 h-12 bg-gray-100 dark:bg-[#27272A] rounded-lg flex items-center justify-center mx-auto mb-4">
                <Icons.plus className="w-6 h-6 text-black dark:text-white" />
              </div>
              <h3 className="font-light tracking-tight text-black dark:text-white mb-2">
                {t("studio.quickActions.createCourse")}
              </h3>
              <p className="text-sm font-light text-gray-500 dark:text-[#71717A]">
                {t("studio.quickActions.createCourseDesc")}
              </p>
            </CardBody>
          </Card>

          <Card
            isPressable
            onPress={() => router.push("/studio/courses")}
            className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:shadow-lg transition-shadow cursor-pointer"
          >
            <CardBody className="p-6 text-center">
              <div className="w-12 h-12 bg-gray-100 dark:bg-[#27272A] rounded-lg flex items-center justify-center mx-auto mb-4">
                <Icons.bookOpen className="w-6 h-6 text-black dark:text-white" />
              </div>
              <h3 className="font-light tracking-tight text-black dark:text-white mb-2">
                {t("studio.quickActions.manageCourses")}
              </h3>
              <p className="text-sm font-light text-gray-500 dark:text-[#71717A]">
                {t("studio.quickActions.manageCoursesDesc")}
              </p>
            </CardBody>
          </Card>

          <Card
            isPressable
            onPress={() => router.push("/studio/analytics")}
            className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:shadow-lg transition-shadow cursor-pointer"
          >
            <CardBody className="p-6 text-center">
              <div className="w-12 h-12 bg-gray-100 dark:bg-[#27272A] rounded-lg flex items-center justify-center mx-auto mb-4">
                <Icons.chartBar className="w-6 h-6 text-black dark:text-white" />
              </div>
              <h3 className="font-light tracking-tight text-black dark:text-white mb-2">
                {t("studio.quickActions.analytics")}
              </h3>
              <p className="text-sm font-light text-gray-500 dark:text-[#71717A]">
                {t("studio.quickActions.analyticsDesc")}
              </p>
            </CardBody>
          </Card>
        </div>

        {/* Message d'erreur */}
        {error && (
          <Card className="border border-red-200 bg-red-50 dark:bg-red-950/20 mt-6">
            <CardBody className="p-4">
              <div className="flex items-center space-x-2">
                <Icons.warning className="w-5 h-5 text-red-600" />
                <span className="font-light text-red-600">{error}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadDashboardData}
                >
                  {t("studio.error.retry")}
                </Button>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}