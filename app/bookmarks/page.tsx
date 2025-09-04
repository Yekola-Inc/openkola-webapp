"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Chip } from "@heroui/chip";
import { Select, SelectItem } from "@heroui/select";
import { Spinner } from "@heroui/spinner";
import { BookmarkedCourse } from "@/lib/services/bookmark.service";
import { BookmarkButton } from "@/shared/components/bookmarks/bookmark-button";
import { useTranslations } from "next-intl";

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<BookmarkedCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState("recent");
  const [total, setTotal] = useState(0);

  const { user } = useAuth();
  const t = useTranslations();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    loadBookmarks();
  }, [user, sortBy]);

  // ========================================
  // CHARGEMENT DES DONNÉES
  // ========================================

  const loadBookmarks = async () => {
    try {
      setIsLoading(true);
      
      const response = await fetch(`/api/v1/bookmarks?sortBy=${sortBy}&limit=50`, {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setBookmarks(data.bookmarks || []);
        setTotal(data.total || 0);
      }
    } catch (error) {
      console.error(t("bookmarks.errorLoading"), error);
    } finally {
      setIsLoading(false);
    }
  };

  // ========================================
  // GESTION DES ACTIONS
  // ========================================

  const handleBookmarkChange = (courseId: string, isBookmarked: boolean) => {
    if (!isBookmarked) {
      // Retirer de la liste locale
      setBookmarks(prev => prev.filter(bookmark => bookmark.id !== courseId));
      setTotal(prev => prev - 1);
    }
  };

  // ========================================
  // FORMATAGE
  // ========================================

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "BEGINNER":
        return "success";
      case "INTERMEDIATE":
        return "warning";
      case "ADVANCED":
        return "danger";
      default:
        return "default";
    }
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case "BEGINNER":
        return t("common.beginner");
      case "INTERMEDIATE":
        return t("common.intermediate");
      case "ADVANCED":
        return t("common.advanced");
      default:
        return level;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "LANGUAGE":
        return t("common.language");
      case "CULTURE":
        return t("common.culture");
      case "OTHER":
        return t("common.other");
      default:
        return type;
    }
  };

  // ========================================
  // RENDU
  // ========================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Spinner size="lg" color="primary" />
          <p className="text-gray-600 dark:text-gray-400">
            {t("bookmarks.loadingFavorites")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-ai-title font-bold text-black dark:text-white mb-2">
              {t("bookmarks.title")}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 font-ai-body">
              {total > 0 ? t("bookmarks.countText", {count: total}) : t("bookmarks.noCoursesText")}
            </p>
          </div>

          {bookmarks.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {t("common.sortBy")}:
              </span>
              <Select
                selectedKeys={[sortBy]}
                onSelectionChange={(keys) => setSortBy(Array.from(keys)[0] as string)}
                className="w-40"
                size="sm"
              >
                <SelectItem key="recent">{t("common.recent")}</SelectItem>
                <SelectItem key="title">{t("common.title")}</SelectItem>
                <SelectItem key="rating">{t("common.rating")}</SelectItem>
              </Select>
            </div>
          )}
        </div>

        {/* Contenu */}
        {bookmarks.length === 0 ? (
          <Card className="border border-gray-200 dark:border-gray-800">
            <CardBody className="p-12 text-center">
              <Icons.heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-ai-title font-semibold text-black dark:text-white mb-2">
                {t("bookmarks.noCourses")}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 font-ai-body mb-6">
                {t("bookmarks.noCoursesDescription")}
              </p>
              <Button
                variant="primary"
                onClick={() => router.push("/catalog")}
                startContent={<Icons.search className="w-4 h-4" />}
              >
                {t("bookmarks.discoverCourses")}
              </Button>
            </CardBody>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookmarks.map((course) => (
              <Card
                key={course.id}
                className="border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all duration-300 group cursor-pointer"
                onClick={() => router.push(`/courses/${course.id}`)}
              >
                <div className="relative h-48 w-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 overflow-hidden">
                  {course.coverImage ? (
                    <img
                      src={course.coverImage}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Icons.bookOpen className="w-16 h-16 text-gray-400" />
                    </div>
                  )}

                  {/* Badge niveau */}
                  <div className="absolute top-3 left-3">
                    <Chip
                      size="sm"
                      color={getLevelColor(course.level)}
                      variant="flat"
                      className="text-xs"
                    >
                      {getLevelLabel(course.level)}
                    </Chip>
                  </div>

                  {/* Bouton bookmark */}
                  <div 
                    className="absolute top-3 right-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <BookmarkButton
                      courseId={course.id}
                      onBookmarkChange={(isBookmarked) => 
                        handleBookmarkChange(course.id, isBookmarked)
                      }
                    />
                  </div>
                </div>

                <CardBody className="p-6">
                  <div className="mb-4">
                    <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white line-clamp-2 mb-2">
                      {course.title}
                    </h3>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <Chip size="sm" variant="flat" color="primary">
                        {getTypeLabel(course.type)}
                      </Chip>
                      <Chip size="sm" variant="flat">
                        {course.languageTaught}
                      </Chip>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-3">
                      {course.shortDescription || course.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-3 text-sm">
                      <div className="flex items-center gap-1">
                        <Icons.star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="font-medium">{course.rating.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                        <Icons.users className="w-4 h-4" />
                        <span>{course.enrollmentsCount}</span>
                      </div>
                    </div>

                    <div className="text-xs text-gray-500">
                      {t("bookmarks.addedOn")} {formatDate(course.bookmarkedAt)}
                    </div>
                  </div>

                  {/* Instructeur */}
                  {(course.creator.firstName || course.creator.lastName) && (
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {t("catalog.instructor")} {course.creator.firstName} {course.creator.lastName}
                      </p>
                    </div>
                  )}
                </CardBody>
              </Card>
            ))}
          </div>
        )}

        {/* Actions rapides */}
        {bookmarks.length > 0 && (
          <Card className="border border-gray-200 dark:border-gray-800 mt-8">
            <CardBody className="p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white mb-2">
                    {t("bookmarks.readyToLearn")}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {t("bookmarks.readyDescription")}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => router.push("/catalog")}
                    startContent={<Icons.search className="w-4 h-4" />}
                  >
                    {t("bookmarks.discoverMore")}
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => router.push(`/courses/${bookmarks[0].id}`)}
                    startContent={<Icons.play className="w-4 h-4" />}
                  >
                    {t("bookmarks.startCourse")}
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}