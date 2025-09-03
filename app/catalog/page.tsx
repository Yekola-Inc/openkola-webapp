"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { Icons } from "@/shared/components/icons";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { useTranslations } from "@/contexts/i18n-context";
import { OpenKolaAIErgonomic } from "@/shared/components/openkola-ai";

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
  thumbnail?: string;
  coverImage?: string;
  isFree: boolean;
  creator: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
  _count: {
    enrollments: number;
    reviews: number;
  };
  rating?: number;
  modules?: Array<{
    id: string;
    title: string;
    lessons: Array<{
      id: string;
      duration?: number;
    }>;
  }>;
}

interface SearchFilters {
  query?: string;
  type?: "LANGUAGE" | "CULTURE" | "OTHER";
  language?: string;
  level?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  region?: string;
  isFree?: boolean;
  minRating?: number;
  maxDuration?: number;
  instructor?: string;
  hasQuiz?: boolean;
  hasCertificate?: boolean;
  sortBy?: string;
  tags?: string[];
}

// ========================================
// CATALOG AI ASSISTANT COMPONENT
// ========================================

function CatalogAIAssistant({ user }: { user: any }) {
  if (!user?.id) {
    return (
      <div className="fixed right-0 top-16 w-96 bg-white dark:bg-[#0E0E13] border-l border-gray-200 dark:border-[#27272A] flex flex-col h-[calc(100vh-4rem)] z-10">
        <div className="flex flex-col items-center justify-center h-full p-6 text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-[#27272A] rounded-lg flex items-center justify-center mb-6">
            <div className="w-8 h-8 bg-gray-400 dark:bg-[#71717A] rounded-sm opacity-60" />
          </div>
          <p className="text-gray-500 dark:text-[#71717A] font-light">Please log in to use OpenKola AI</p>
        </div>
      </div>
    );
  }
  
  return (
    <OpenKolaAIErgonomic
      context={{
        courseId: "catalog",
        userId: user.id
      }}
      config={{
        welcomeMessage: `Hello! I'm your AI course discovery assistant. I can help you:

• Find courses matching your interests
• Recommend learning paths for African languages  
• Answer questions about course levels and content
• Suggest courses based on your goals

What type of course are you looking for today?`,
        placeholder: "Ask about courses, languages, or learning paths...",
        apiUrl: process.env.NEXT_PUBLIC_AI_BOT_URL,
        enableHistory: true,
        enableTypingIndicator: true
      }}
      width="400px"
      height="calc(100vh - 4rem)"
      className="fixed right-4 top-20 z-10 shadow-xl"
    />
  );
}

// ========================================
// MAIN COMPONENT
// ========================================

export default function CatalogPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const t = useTranslations();
  
  // Course state
  const [courses, setCourses] = useState<Course[]>([]);
  const [popularCourses, setPopularCourses] = useState<Course[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      loadCourses();
      loadPopularCourses();
    }
  }, [user, filters, currentPage]);

  const loadCourses = async () => {
    try {
      setIsLoadingCourses(true);
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "12",
        ...(filters.query && { query: filters.query }),
        ...(filters.type && { type: filters.type }),
        ...(filters.language && { language: filters.language }),
        ...(filters.level && { level: filters.level }),
        ...(filters.isFree !== undefined && { isFree: filters.isFree.toString() }),
        ...(filters.sortBy && { sortBy: filters.sortBy }),
      });

      const response = await fetch(`/api/v1/catalog/search?${params}`, {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setCourses(data.data || []);
        setTotalPages(data.pagination?.totalPages || 1);
      }
    } catch (error) {
      console.error("Error loading courses:", error);
    } finally {
      setIsLoadingCourses(false);
    }
  };

  const loadPopularCourses = async () => {
    try {
      const response = await fetch("/api/v1/catalog/popular?limit=3", {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setPopularCourses(data.data || []);
      }
    } catch (error) {
      console.error("Error loading popular courses:", error);
    }
  };

  const handleSearch = () => {
    setFilters(prev => ({ ...prev, query: searchQuery }));
    setCurrentPage(1);
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const getDifficultyLabel = (level: string) => {
    switch (level) {
      case "BEGINNER": return "Beginner";
      case "INTERMEDIATE": return "Intermediate";
      case "ADVANCED": return "Advanced";
      default: return level;
    }
  };

  const getCourseDuration = (course: Course) => {
    if (!course.modules) return null;
    const totalMinutes = course.modules.reduce((total, module) => {
      return total + module.lessons.reduce((lessonTotal, lesson) => 
        lessonTotal + (lesson.duration || 0), 0);
    }, 0);
    
    if (totalMinutes < 60) return `${totalMinutes}m`;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0E0E13] flex items-center justify-center transition-colors duration-200">
        <div className="flex flex-col items-center gap-6">
          <div className="animate-spin h-6 w-6 border border-black dark:border-white border-t-transparent rounded-full"></div>
          <p className="text-gray-500 dark:text-[#71717A] font-light text-lg tracking-wide">Loading courses...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#0E0E13] transition-colors duration-200">
      <div className="max-w-8xl mx-auto">
        {/* Header - Vapi inspired minimal style */}
        <div className="px-6 lg:px-8 py-16 border-b border-gray-200 dark:border-[#27272A]">
          <div className="max-w-3xl">
            <h1 className="text-6xl font-light tracking-tighter text-black dark:text-white mb-6 leading-[1.1]">
              Course Catalog
            </h1>
            <p className="text-xl text-gray-600 dark:text-[#A1A1AA] font-light leading-relaxed">
              Discover African languages and cultures through our expertly crafted courses
            </p>
          </div>
        </div>

        <div className="flex min-h-[calc(100vh-theme(spacing.32))]">
          {/* Left Sidebar - Filters */}
          <aside className="hidden lg:block w-80 flex-shrink-0 border-r border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
            <div className="sticky top-0 p-8 space-y-8">
              {/* Search */}
              <div>
                <label className="block text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-4">
                  Search Courses
                </label>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Search by title, topic, or language..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    startContent={<Icons.search className="w-4 h-4 text-gray-400 dark:text-[#71717A]" />}
                    classNames={{
                      base: "w-full",
                      inputWrapper: "border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:border-gray-300 dark:hover:border-[#3F3F46] group-data-[focus=true]:border-black dark:group-data-[focus=true]:border-white"
                    }}
                  />
                </div>
              </div>

              {/* Quick Filters */}
              <div>
                <h3 className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-4">
                  Quick Filters
                </h3>
                <div className="space-y-2">
                  <button
                    onClick={() => handleFilterChange('isFree', true)}
                    className={`w-full text-left px-4 py-3 text-sm transition-colors duration-200 ${
                      filters.isFree === true
                        ? 'bg-gray-100 dark:bg-[#18181B] text-black dark:text-white'
                        : 'text-gray-600 dark:text-[#A1A1AA] hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#18181B]/50'
                    }`}
                  >
                    Free Courses
                  </button>
                  <button
                    onClick={() => handleFilterChange('type', 'LANGUAGE')}
                    className={`w-full text-left px-4 py-3 text-sm transition-colors duration-200 ${
                      filters.type === 'LANGUAGE'
                        ? 'bg-gray-100 dark:bg-[#18181B] text-black dark:text-white'
                        : 'text-gray-600 dark:text-[#A1A1AA] hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#18181B]/50'
                    }`}
                  >
                    Language Courses
                  </button>
                  <button
                    onClick={() => handleFilterChange('type', 'CULTURE')}
                    className={`w-full text-left px-4 py-3 text-sm transition-colors duration-200 ${
                      filters.type === 'CULTURE'
                        ? 'bg-gray-100 dark:bg-[#18181B] text-black dark:text-white'
                        : 'text-gray-600 dark:text-[#A1A1AA] hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#18181B]/50'
                    }`}
                  >
                    Cultural Studies
                  </button>
                </div>
              </div>

              {/* Level Filter */}
              <div>
                <h3 className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-4">
                  Difficulty Level
                </h3>
                <Select
                  placeholder="Select level"
                  value={filters.level || ""}
                  onChange={(value) => handleFilterChange('level', value)}
                  classNames={{
                    trigger: "border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:border-gray-300 dark:hover:border-[#3F3F46]"
                  }}
                >
                  <SelectItem key="BEGINNER">Beginner</SelectItem>
                  <SelectItem key="INTERMEDIATE">Intermediate</SelectItem>
                  <SelectItem key="ADVANCED">Advanced</SelectItem>
                </Select>
              </div>

              {/* Language Filter */}
              <div>
                <h3 className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-4">
                  Language
                </h3>
                <Select
                  placeholder="Select language"
                  value={filters.language || ""}
                  onChange={(value) => handleFilterChange('language', value)}
                  classNames={{
                    trigger: "border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:border-gray-300 dark:hover:border-[#3F3F46]"
                  }}
                >
                  {["Français", "Lingala", "Swahili", "Wolof", "Bambara"].map((lang) => (
                    <SelectItem key={lang}>{lang}</SelectItem>
                  ))}
                </Select>
              </div>

              {/* Clear Filters */}
              {(Object.keys(filters).length > 0 || searchQuery) && (
                <button
                  onClick={() => {
                    setFilters({});
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-[#27272A] text-black dark:text-white bg-white dark:bg-[#0E0E13] hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200 text-sm font-medium tracking-wide flex items-center justify-center gap-2"
                >
                  <Icons.refresh className="w-4 h-4" />
                  Clear All Filters
                </button>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 px-6 py-8 max-w-none xl:mr-96">

            {/* Popular courses */}
            {popularCourses.length > 0 && (
              <div className="mb-20">
                <div className="flex items-center justify-between mb-12">
                  <h2 className="text-3xl font-light text-black dark:text-white tracking-tight">
                    Popular Courses
                  </h2>
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-[#71717A]">
                    <Icons.star className="w-4 h-4 text-amber-400" />
                    <span>Trending now</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {popularCourses.map((course) => (
                    <div
                      key={course.id}
                      onClick={() => router.push(`/courses/${course.id}`)}
                      className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:border-gray-300 dark:hover:border-[#3F3F46] transition-all duration-200 cursor-pointer group overflow-hidden"
                    >
                      {/* Popular badge */}
                      <div className="absolute top-4 right-4 z-10">
                        <div className="px-2 py-1 bg-amber-500 text-white text-xs font-medium tracking-wider uppercase rounded">
                          Popular
                        </div>
                      </div>

                      {/* Course Image */}
                      <div className="aspect-[16/9] bg-gray-50 dark:bg-[#18181B] relative overflow-hidden">
                        {course.coverImage || course.thumbnail ? (
                          <img
                            src={course.coverImage || course.thumbnail}
                            alt={course.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <Icons.bookOpen className="w-12 h-12 text-gray-300 dark:text-[#52525B]" />
                          </div>
                        )}
                        
                        {/* Free badge */}
                        {course.isFree && (
                          <div className="absolute top-4 left-4">
                            <div className="px-2 py-1 bg-black dark:bg-white text-white dark:text-black text-xs font-medium tracking-wider uppercase rounded">
                              Free
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Course Content */}
                      <div className="p-6">
                        <h3 className="text-lg font-light text-black dark:text-white mb-3 tracking-tight">
                          {course.title}
                        </h3>
                        
                        <div className="flex items-center gap-3 mb-4">
                          <span className="text-xs text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                            {getDifficultyLabel(course.level)}
                          </span>
                          <div className="w-1 h-1 bg-gray-300 dark:bg-[#52525B] rounded-full" />
                          <span className="text-xs text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                            {course.languageTaught}
                          </span>
                        </div>

                        <p className="text-sm text-gray-600 dark:text-[#A1A1AA] mb-4 font-light leading-relaxed line-clamp-2">
                          {course.shortDescription || course.description}
                        </p>
                        
                        {/* Creator */}
                        <div className="flex items-center justify-between text-xs text-gray-400 dark:text-[#71717A]">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-gray-200 dark:bg-[#27272A] rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-black dark:text-white">
                                {course.creator.firstName?.charAt(0) || 'I'}
                              </span>
                            </div>
                            <span className="font-medium">
                              {`${course.creator.firstName || ""} ${course.creator.lastName || ""}`.trim() || "Instructor"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Icons.users className="w-4 h-4" />
                            <span>{course._count.enrollments} students</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Results Header */}
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-4">
                <h2 className="text-3xl font-light text-black dark:text-white tracking-tight">
                  All Courses
                </h2>
                {!isLoadingCourses && (
                  <span className="text-sm text-gray-500 dark:text-[#71717A]">
                    {courses.length} courses found
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Select
                  placeholder="Sort by"
                  value={filters.sortBy || ""}
                  onChange={(value) => handleFilterChange('sortBy', value)}
                  classNames={{
                    base: "w-40",
                    trigger: "border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:border-gray-300 dark:hover:border-[#3F3F46]"
                  }}
                >
                  <SelectItem key="newest">Newest</SelectItem>
                  <SelectItem key="popular">Most Popular</SelectItem>
                  <SelectItem key="rating">Highest Rated</SelectItem>
                </Select>
              </div>
            </div>

            {/* Course grid */}
            {isLoadingCourses ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
                    <div className="aspect-[16/9] bg-gray-100 dark:bg-[#18181B] animate-pulse" />
                    <div className="p-6">
                      <div className="h-5 bg-gray-200 dark:bg-[#27272A] rounded mb-3 animate-pulse" />
                      <div className="h-4 bg-gray-200 dark:bg-[#27272A] rounded mb-2 animate-pulse" />
                      <div className="h-4 bg-gray-200 dark:bg-[#27272A] rounded w-2/3 animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : courses.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {courses.map((course) => (
                    <div
                      key={course.id}
                      onClick={() => router.push(`/courses/${course.id}`)}
                      className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:border-gray-300 dark:hover:border-[#3F3F46] transition-all duration-200 cursor-pointer group overflow-hidden"
                    >
                      {/* Course Image */}
                      <div className="aspect-[16/9] bg-gray-50 dark:bg-[#18181B] relative overflow-hidden">
                        {course.coverImage || course.thumbnail ? (
                          <img
                            src={course.coverImage || course.thumbnail}
                            alt={course.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <Icons.bookOpen className="w-12 h-12 text-gray-300 dark:text-[#52525B]" />
                          </div>
                        )}
                        
                        {/* Free badge */}
                        {course.isFree && (
                          <div className="absolute top-4 left-4">
                            <div className="px-2 py-1 bg-black dark:bg-white text-white dark:text-black text-xs font-medium tracking-wider uppercase rounded">
                              Free
                            </div>
                          </div>
                        )}

                        {/* Rating badge */}
                        {course.rating && (
                          <div className="absolute top-4 right-4">
                            <div className="flex items-center gap-1 px-2 py-1 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded">
                              <Icons.star className="w-4 h-4 text-amber-400 fill-current" />
                              <span className="text-sm font-medium text-black dark:text-white">
                                {course.rating.toFixed(1)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Course Content */}
                      <div className="p-6">
                        <h3 className="text-lg font-light text-black dark:text-white mb-3 tracking-tight">
                          {course.title}
                        </h3>
                        
                        <div className="flex items-center gap-3 mb-4">
                          <span className="text-xs text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                            {getDifficultyLabel(course.level)}
                          </span>
                          <div className="w-1 h-1 bg-gray-300 dark:bg-[#52525B] rounded-full" />
                          <span className="text-xs text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                            {course.languageTaught}
                          </span>
                        </div>

                        <p className="text-sm text-gray-600 dark:text-[#A1A1AA] mb-4 font-light leading-relaxed line-clamp-2">
                          {course.shortDescription || course.description}
                        </p>
                        
                        {/* Stats */}
                        <div className="flex items-center justify-between text-xs text-gray-400 dark:text-[#71717A]">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-gray-200 dark:bg-[#27272A] rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-black dark:text-white">
                                {course.creator.firstName?.charAt(0) || 'I'}
                              </span>
                            </div>
                            <span className="font-medium">
                              {`${course.creator.firstName || ""} ${course.creator.lastName || ""}`.trim() || "Instructor"}
                            </span>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1">
                              <Icons.users className="w-4 h-4" />
                              <span>{course._count.enrollments}</span>
                            </div>
                            {getCourseDuration(course) && (
                              <div className="flex items-center gap-1">
                                <Icons.clock className="w-4 h-4" />
                                <span>{getCourseDuration(course)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-4 mt-12">
                    <button
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border border-gray-200 dark:border-[#27272A] text-black dark:text-white bg-white dark:bg-[#0E0E13] hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200 text-sm font-medium tracking-wide disabled:opacity-50 flex items-center gap-2"
                    >
                      <Icons.chevronLeft className="w-4 h-4" />
                      Previous
                    </button>
                    
                    <div className="flex items-center gap-2">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const page = i + 1;
                        const isActive = page === currentPage;
                        return (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`w-10 h-10 text-sm font-medium transition-colors duration-200 ${
                              isActive
                                ? 'bg-black dark:bg-white text-white dark:text-black'
                                : 'text-gray-600 dark:text-[#71717A] hover:bg-gray-100 dark:hover:bg-[#18181B]'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      })}
                    </div>
                    
                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border border-gray-200 dark:border-[#27272A] text-black dark:text-white bg-white dark:bg-[#0E0E13] hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200 text-sm font-medium tracking-wide disabled:opacity-50 flex items-center gap-2"
                    >
                      Next
                      <Icons.chevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] p-16 text-center">
                <div className="max-w-md mx-auto">
                  <div className="w-20 h-20 bg-gray-100 dark:bg-[#18181B] rounded-lg flex items-center justify-center mx-auto mb-6">
                    <Icons.search className="w-10 h-10 text-gray-300 dark:text-[#52525B]" />
                  </div>
                  <h3 className="text-2xl font-light text-black dark:text-white mb-3 tracking-tight">
                    No courses found
                  </h3>
                  <p className="text-gray-500 dark:text-[#71717A] font-light leading-relaxed mb-6">
                    We couldn't find any courses matching your criteria. Try adjusting your filters or search terms.
                  </p>
                  <button
                    onClick={() => {
                      setFilters({});
                      setSearchQuery("");
                      setCurrentPage(1);
                    }}
                    className="px-6 py-3 border border-gray-200 dark:border-[#27272A] text-black dark:text-white bg-white dark:bg-[#0E0E13] hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200 text-sm font-medium tracking-wide flex items-center gap-2 mx-auto"
                  >
                    <Icons.refresh className="w-4 h-4" />
                    Clear All Filters
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
        
        {/* AI Chat Sidebar - Fixed */}
        <CatalogAIAssistant user={user} />
      </div>

      {/* Mobile Filter Button */}
      <div className="lg:hidden fixed bottom-6 left-6 z-50">
        <button className="px-4 py-3 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors duration-200 text-sm font-medium tracking-wide flex items-center gap-2 shadow-lg">
          <Icons.filter className="w-4 h-4" />
          Filters
        </button>
      </div>
    </div>
  );
}