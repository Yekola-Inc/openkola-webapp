"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { Icons } from "@/shared/components/icons";
import { Button } from "@/shared/components/ui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Chip } from "@heroui/chip";
import { useTranslations } from "@/contexts/i18n-context";
import { OpenKolaAIFab } from "@/shared/components/ai/openkola-ai-fab";
import { useOpenKolaAI } from "@/contexts/openkola-ai-context";
import { SearchBar } from "@/shared/components/catalog/search-bar";
import { AdvancedFilters } from "@/shared/components/catalog/advanced-filters";
import { useRef } from "react";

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
// COMPOSANT PRINCIPAL
// ========================================

// AI Course Chat Sidebar Component
function AICourseChatSidebar({ courses }: { courses: Course[] }) {
  const { messages, isLoading, sendMessage } = useOpenKolaAI();
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const t = useTranslations();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const message = inputValue.trim();
    setInputValue("");
    await sendMessage(message);
  };

  const handleQuickQuestion = async (question: string) => {
    setInputValue(question);
    await sendMessage(question);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <aside className="hidden xl:block w-96 flex-shrink-0 border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-black fixed right-0 top-16 bottom-0 z-20">
      <div className="flex flex-col h-full">
        {/* Chat Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-ai dark:bg-ai-600 flex items-center justify-center">
              <Icons.sparkles className="w-5 h-5 text-ai-foreground dark:text-white" />
            </div>
            <div>
              <h3 className="font-mono font-semibold text-black dark:text-white">OpenKola AI</h3>
              <p className="text-xs font-mono text-gray-600 dark:text-gray-400">{t('catalog.aiAssistant')}</p>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* AI Welcome Message */}
          {messages.length === 0 && (
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-black dark:bg-white flex items-center justify-center flex-shrink-0 mt-1">
                <Icons.sparkles className="w-3 h-3 text-white dark:text-black" />
              </div>
              <div className="flex-1">
                <div className="bg-gray-100 dark:bg-gray-900 p-3 border border-gray-200 dark:border-gray-800">
                  <p className="text-sm font-mono text-black dark:text-white leading-relaxed">
                    {t('catalog.aiWelcome')}
                  </p>
                  <ul className="mt-2 text-xs font-mono text-gray-600 dark:text-gray-400 space-y-1">
                    <li>{t('catalog.aiFindCourses')}</li>
                    <li>{t('catalog.aiRecommendPaths')}</li>
                    <li>{t('catalog.aiAnswerQuestions')}</li>
                    <li>{t('catalog.aiSuggestLevels')}</li>
                  </ul>
                </div>
                <p className="text-xs font-mono text-gray-500 dark:text-gray-500 mt-1">{t('catalog.ai')} • {t('catalog.now')}</p>
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.map((message) => (
            <div key={message.id} className={`flex items-start gap-3 ${
              message.role === "user" ? "flex-row-reverse" : ""
            }`}>
              <div className={`w-6 h-6 flex items-center justify-center flex-shrink-0 mt-1 ${
                message.role === "user" 
                  ? "bg-gray-800 dark:bg-gray-200" 
                  : "bg-black dark:bg-white"
              }`}>
                {message.role === "user" ? (
                  <Icons.user className="w-3 h-3 text-white dark:text-black" />
                ) : (
                  <Icons.sparkles className="w-3 h-3 text-white dark:text-black" />
                )}
              </div>
              <div className="flex-1">
                <div className={`p-3 border border-gray-200 dark:border-gray-800 ${
                  message.role === "user" 
                    ? "bg-gray-800 dark:bg-gray-200" 
                    : "bg-gray-100 dark:bg-gray-900"
                }`}>
                  <p className={`text-sm font-mono leading-relaxed whitespace-pre-wrap ${
                    message.role === "user" 
                      ? "text-white dark:text-black" 
                      : "text-black dark:text-white"
                  }`}>
                    {message.content}
                  </p>
                </div>
                <p className="text-xs font-mono text-gray-500 dark:text-gray-500 mt-1">
                  {message.role === "user" ? t('catalog.you') : t('catalog.ai')} • {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}

          {/* Loading */}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-black dark:bg-white flex items-center justify-center flex-shrink-0 mt-1">
                <Icons.sparkles className="w-3 h-3 text-white dark:text-black" />
              </div>
              <div className="flex-1">
                <div className="bg-gray-100 dark:bg-gray-900 p-3 border border-gray-200 dark:border-gray-800">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-black dark:bg-white animate-bounce"></div>
                    <div className="w-2 h-2 bg-black dark:bg-white animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-black dark:bg-white animate-bounce delay-200"></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />

          {/* Suggested Questions */}
          {messages.length === 0 && (
            <div className="space-y-2">
              <p className="text-xs font-mono text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                {t('catalog.quickQuestions')}
              </p>
              <div className="space-y-2">
                <button 
                  onClick={() => handleQuickQuestion(t('catalog.swahiliBeginner'))}
                  className="w-full text-left p-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <p className="text-sm font-mono text-black dark:text-white">
                    {t('catalog.swahiliBeginner')}
                  </p>
                </button>
                <button 
                  onClick={() => handleQuickQuestion(t('catalog.westAfricaCulture'))}
                  className="w-full text-left p-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <p className="text-sm font-mono text-black dark:text-white">
                    {t('catalog.westAfricaCulture')}
                  </p>
                </button>
                <button 
                  onClick={() => handleQuickQuestion(t('catalog.businessBambara'))}
                  className="w-full text-left p-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <p className="text-sm font-mono text-black dark:text-white">
                    {t('catalog.businessBambara')}
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={t('catalog.askAnything')}
              disabled={isLoading}
              className="flex-1 px-3 py-2 bg-white dark:bg-black border border-gray-200 dark:border-gray-800 text-sm font-mono text-black dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:border-gray-400 dark:focus:border-gray-600"
            />
            <button 
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="px-3 py-2 bg-ai dark:bg-ai-600 text-ai-foreground dark:text-white hover:bg-ai-600 dark:hover:bg-ai-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Icons.send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-xs font-mono text-gray-500 dark:text-gray-500 mt-2 text-center">
            {t('catalog.aiDisclaimer')}
          </p>
        </div>
      </div>
    </aside>
  );
}

export default function CatalogPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const t = useTranslations();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // État des cours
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
      console.error("Erreur chargement cours:", error);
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
      console.error("Erreur chargement cours populaires:", error);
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
    
    if (totalMinutes < 60) return `${totalMinutes} min`;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
  };


  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-8 h-8 border-2 border-gray-200 dark:border-gray-700 border-t-gray-800 dark:border-t-gray-300 rounded-full animate-spin"></div>
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Loading courses...
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Preparing your learning experience
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950">
      <div className="max-w-8xl mx-auto">
        {/* Header */}
        <div className="px-6 lg:px-8 py-8 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight">
              {t('catalog.courseCatalog')}
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
              {t('catalog.discoverDescription')}
            </p>
          </div>
        </div>

        <div className="flex min-h-[calc(100vh-theme(spacing.32))]">
          {/* Left Sidebar - Filters */}
          <aside className="hidden lg:block w-72 flex-shrink-0 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="sticky top-0 p-6 space-y-8">
              {/* Search */}
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-3">
                  {t('catalog.searchCourses')}
                </label>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder={t('catalog.searchPlaceholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    startContent={<Icons.search className="w-4 h-4 text-gray-400" />}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Quick Filters */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                  {t('catalog.quickFilters')}
                </h3>
                <div className="space-y-2">
                  <button
                    onClick={() => handleFilterChange('isFree', true)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      filters.isFree === true
                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
{t('catalog.freeCourses')}
                  </button>
                  <button
                    onClick={() => handleFilterChange('type', 'LANGUAGE')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      filters.type === 'LANGUAGE'
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
{t('catalog.languageCourses')}
                  </button>
                  <button
                    onClick={() => handleFilterChange('type', 'CULTURE')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      filters.type === 'CULTURE'
                        ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
{t('catalog.culturalStudies')}
                  </button>
                </div>
              </div>

              {/* Level Filter */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                  {t('catalog.difficultyLevel')}
                </h3>
                <Select
                  placeholder={t('catalog.selectLevel')}
                  value={filters.level || ""}
                  onChange={(value) => handleFilterChange('level', value)}
                >
                  <SelectItem key="BEGINNER">
{t('catalog.beginner')}
                  </SelectItem>
                  <SelectItem key="INTERMEDIATE">
{t('catalog.intermediate')}
                  </SelectItem>
                  <SelectItem key="ADVANCED">
{t('catalog.advanced')}
                  </SelectItem>
                </Select>
              </div>

              {/* Language Filter */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                  {t('catalog.language')}
                </h3>
                <Select
                  placeholder={t('catalog.selectLanguage')}
                  value={filters.language || ""}
                  onChange={(value) => handleFilterChange('language', value)}
                >
                  {["Français", "Lingala", "Swahili", "Wolof", "Bambara"].map((lang) => (
                    <SelectItem key={lang}>
                      {lang}
                    </SelectItem>
                  ))}
                </Select>
              </div>

              {/* Clear Filters */}
              {(Object.keys(filters).length > 0 || searchQuery) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setFilters({});
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  className="w-full"
                  startContent={<Icons.refresh className="w-4 h-4" />}
                >
{t('catalog.clearAllFilters')}
                </Button>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 px-6 py-6 max-w-none xl:mr-96">

            {/* Popular courses */}
            {popularCourses.length > 0 && (
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
{t('catalog.popularCourses')}
                  </h2>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Icons.star className="w-4 h-4 text-yellow-500" />
                    <span>{t('catalog.trendingNow')}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {popularCourses.map((course) => (
                    <Card
                      key={course.id}
                      isPressable
                      onPress={() => router.push(`/courses/${course.id}`)}
                      className="group border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-600 transition-all hover:shadow-lg hover:shadow-gray-200/20 dark:hover:shadow-none bg-white dark:bg-gray-900"
                    >
                      <div className="aspect-[16/10] bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 relative overflow-hidden">
                        {course.thumbnail ? (
                          <img
                            src={course.thumbnail}
                            alt={course.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <Icons.image className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute top-3 right-3">
                          <div className="flex items-center gap-1 px-2 py-1 bg-ai text-ai-foreground text-xs font-medium rounded">
                            <Icons.fire className="w-3 h-3" />
                            <span>Popular</span>
                          </div>
                        </div>
                      </div>
                      <CardBody className="p-6">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {course.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4 leading-relaxed">
                          {course.shortDescription || course.description}
                        </p>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <Icons.user className="w-3 h-3" />
                            <span>{course._count.enrollments} students</span>
                          </div>
                          <div className={`px-2 py-1 rounded text-xs font-medium ${
                            course.isFree 
                              ? "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400" 
                              : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                          }`}>
                            {course.isFree ? "Free" : "Premium"}
                          </div>
                        </div>
                      </CardBody>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  All Courses
                </h2>
                {!isLoadingCourses && (
                  <span className="text-sm text-gray-500 dark:text-gray-400">
{courses.length} {t('catalog.coursesFound')}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Select
                  placeholder="Sort by"
                  value={filters.sortBy || ""}
                  onChange={(value) => handleFilterChange('sortBy', value)}
                  className="w-40"
                >
                  <SelectItem key="newest">
                    Newest
                  </SelectItem>
                  <SelectItem key="popular">
                    Most Popular
                  </SelectItem>
                  <SelectItem key="rating">
                    Highest Rated
                  </SelectItem>
                </Select>
              </div>
            </div>

            {/* Course grid */}
            {isLoadingCourses ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                    <div className="aspect-[16/10] bg-gray-100 dark:bg-gray-800 animate-pulse" />
                    <CardBody className="p-6">
                      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-md mb-3 animate-pulse" />
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-md mb-2 animate-pulse" />
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-2/3 animate-pulse" />
                    </CardBody>
                  </Card>
                ))}
              </div>
            ) : courses.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {courses.map((course) => (
                    <Card
                      key={course.id}
                      isPressable
                      onPress={() => router.push(`/courses/${course.id}`)}
                      className="group border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-600 transition-all hover:shadow-lg hover:shadow-gray-200/20 dark:hover:shadow-none bg-white dark:bg-gray-900"
                    >
                      <div className="aspect-[16/10] bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 relative overflow-hidden">
                        {course.coverImage || course.thumbnail ? (
                          <img
                            src={course.coverImage || course.thumbnail}
                            alt={course.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <Icons.bookOpen className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                        
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        
                        {/* Status badges */}
                        <div className="absolute top-3 left-3 flex gap-2">
                          {course.isFree && (
                            <div className="px-2 py-1 bg-green-500 text-white text-xs font-medium rounded">
                              Free
                            </div>
                          )}
                          <div className="px-2 py-1 bg-black/70 text-white text-xs font-medium rounded backdrop-blur-sm">
                            {getDifficultyLabel(course.level)}
                          </div>
                        </div>

                        {/* Rating */}
                        {course.rating && (
                          <div className="absolute bottom-3 right-3 flex items-center gap-1 px-2 py-1 bg-white/90 dark:bg-gray-900/90 rounded backdrop-blur-sm">
                            <Icons.star className="w-3 h-3 text-yellow-500 fill-current" />
                            <span className="text-xs font-medium text-gray-900 dark:text-white">
                              {course.rating.toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      <CardBody className="p-6">
                        <div className="mb-3">
                          <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-tight">
                            {course.title}
                          </h3>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4 leading-relaxed">
                          {course.shortDescription || course.description}
                        </p>
                        
                        {/* Creator */}
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-7 h-7 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center overflow-hidden">
                            {course.creator.avatar ? (
                              <img
                                src={course.creator.avatar}
                                alt={course.creator.firstName || "Creator"}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Icons.user className="w-4 h-4 text-gray-500" />
                            )}
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {course.creator.firstName} {course.creator.lastName}
                            </span>
                          </div>
                        </div>
                        
                        {/* Metadata */}
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 pt-3">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1">
                              <Icons.globe className="w-3 h-3" />
                              <span>{course.languageTaught}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Icons.user className="w-3 h-3" />
                              <span>{course._count.enrollments}</span>
                            </div>
                          </div>
                          
                          {/* Duration */}
                          {getCourseDuration(course) && (
                            <div className="flex items-center gap-1">
                              <Icons.clock className="w-3 h-3" />
                              <span>{getCourseDuration(course)}</span>
                            </div>
                          )}
                        </div>
                      </CardBody>
                    </Card>
                  ))}
            </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-4 mt-12">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      startContent={<Icons.chevronLeft className="w-4 h-4" />}
                      className="border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
                    >
                      Previous
                    </Button>
                    
                    <div className="flex items-center gap-2">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const page = i + 1;
                        const isActive = page === currentPage;
                        return (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                              isActive
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      })}
                    </div>
                    
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      endContent={<Icons.chevronRight className="w-4 h-4" />}
                      className="border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
                    >
                      Next
                    </Button>
                  </div>
                )}
          </>
              ) : (
                <Card className="border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                  <CardBody className="p-16 text-center">
                    <div className="max-w-md mx-auto">
                      <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Icons.search className="w-10 h-10 text-gray-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
{t('catalog.noCoursesFound')}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                        We couldn't find any courses matching your criteria. Try adjusting your filters or search terms.
                      </p>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setFilters({});
                          setSearchQuery("");
                          setCurrentPage(1);
                        }}
                        startContent={<Icons.refresh className="w-4 h-4" />}
                      >
      {t('catalog.clearAllFilters')}
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              )}
          </main>

        </div>
        
        {/* AI Chat Sidebar - Fixed */}
        <AICourseChatSidebar courses={courses} />
      </div>

      {/* Mobile Filter Button */}
      <div className="lg:hidden fixed bottom-6 left-6 z-50">
        <Button
          className="bg-blue-600 text-white shadow-lg"
          startContent={<Icons.filter className="w-4 h-4" />}
          onClick={() => {
            // TODO: Implement mobile filter modal
          }}
        >
          Filters
        </Button>
      </div>

    </div>
  );
}