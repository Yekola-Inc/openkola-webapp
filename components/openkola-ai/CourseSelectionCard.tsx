'use client';
import { useState, useEffect, useMemo } from 'react';
import { useChatStore } from '@/lib/openkola-ai/store';
import { useWs } from '@/lib/openkola-ai/wsClient';
import { Check, Search, Users, BookOpen, GraduationCap, Tag } from 'lucide-react';

type Course = {
  id: string;
  title: string;
  shortDescription?: string;
  languageTaught: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  tags: string[];
  coverImage?: string;
  creator: {
    firstName: string;
    lastName: string;
  };
  _count: {
    enrollments: number;
  };
  isEnrolled?: boolean;
};

type Props = {
  onCourseSelect?: () => void;
};

export default function CourseSelectionCard({ onCourseSelect }: Props) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [selecting, setSelecting] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const activeId = useChatStore(s => s.activeId);
  const setActiveConversation = useChatStore(s => s.setActiveConversation);
  const findConversationByCourse = useChatStore(s => s.findConversationByCourse);
  const createConversationWithCourse = useChatStore(s => s.createConversationWithCourse);
  const attachCourse = useChatStore(s => s.attachCourse);
  const { setCourseContext } = useWs(activeId);

  // Get unique languages for filter tabs
  const languages = useMemo(() => {
    const langs = Array.from(new Set(courses.map(c => c.languageTaught)));
    return langs.sort();
  }, [courses]);

  // Filter courses by search and language
  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
      const matchesSearch = !searchTerm ||
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.languageTaught.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesFilter = activeFilter === 'all' || course.languageTaught === activeFilter;
      return matchesSearch && matchesFilter;
    });
  }, [courses, searchTerm, activeFilter]);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/v1/catalog/courses/public');
      if (response.ok) {
        const data = await response.json();
        setCourses(data.courses || []);
      }
    } catch (error) {
      console.error('[ERROR] Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseDetails = async (courseId: string) => {
    try {
      const response = await fetch(`/api/v1/catalog/courses/${courseId}/details`);
      if (response.ok) {
        const data = await response.json();
        return data.course;
      }
      return null;
    } catch (error) {
      console.error('[ERROR] Error fetching course details:', error);
      return null;
    }
  };

  const handleCourseSelect = async (course: Course) => {
    if (selecting) return;
    setSelecting(course.id);

    try {
      const detailedCourse = await fetchCourseDetails(course.id);

      if (!detailedCourse) {
        console.error('[ERROR] Could not fetch course details');
        return;
      }

      const courseContext = {
        courseId: course.id,
        title: course.title,
        targetLanguage: course.languageTaught,
        level: course.level,
        description: course.shortDescription || course.title,
        tags: course.tags,
        instructor: `${course.creator.firstName} ${course.creator.lastName}`,
        enrollmentCount: course._count.enrollments,
        fullDescription: detailedCourse.description,
        modules: detailedCourse.modules?.map((module: any) => ({
          id: module.id,
          title: module.title,
          description: module.description,
          order: module.order,
          duration: module.duration,
          lessons: module.lessons?.map((lesson: any) => ({
            id: lesson.id,
            title: lesson.title,
            description: lesson.description,
            type: lesson.type,
            order: lesson.order,
            duration: lesson.duration,
            hasQuiz: lesson.hasQuiz,
            hasResources: lesson.hasResources,
            hasMediaFiles: lesson.hasMediaFiles,
            resourcesCount: lesson.resources?.length || 0,
            mediaFilesCount: lesson.mediaFiles?.length || 0
          })) || []
        })) || [],
        totalModules: detailedCourse._count?.modules || 0,
        totalLessons: detailedCourse.modules?.reduce((total: number, module: any) =>
          total + (module.lessons?.length || 0), 0) || 0
      };

      const existingConversation = findConversationByCourse(course.id);

      if (existingConversation) {
        setActiveConversation(existingConversation.id);
        attachCourse(existingConversation.id, courseContext);
        setCourseContext(courseContext);
      } else {
        createConversationWithCourse(courseContext);
        setCourseContext(courseContext);
      }

      setSelectedCourse(course);
      onCourseSelect?.();

    } catch (error) {
      console.error('[ERROR] Failed to select course:', error);
    } finally {
      setSelecting(null);
    }
  };

  const levelConfig = {
    BEGINNER: { label: 'Beginner', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' },
    INTERMEDIATE: { label: 'Intermediate', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' },
    ADVANCED: { label: 'Advanced', color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20' }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-[#0E0E10]">
      {/* Search */}
      <div className="p-3 bg-white dark:bg-[#0E0E10] border-b border-gray-200 dark:border-[#1F1F23]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-gray-100 dark:bg-[#1F1F23] border border-gray-200 dark:border-[#27272A] rounded-xl text-sm text-black dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Language Filter Tabs */}
      {languages.length > 0 && (
        <div className="px-3 py-2.5 bg-white dark:bg-[#0E0E10] border-b border-gray-200 dark:border-[#1F1F23]">
          <div className="flex gap-2 overflow-x-auto scrollbar-none pb-0.5">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
                activeFilter === 'all'
                  ? 'bg-yellow-400 text-black shadow-sm'
                  : 'bg-gray-100 dark:bg-[#1F1F23] text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#27272A]'
              }`}
            >
              All ({courses.length})
            </button>
            {languages.map(lang => {
              const count = courses.filter(c => c.languageTaught === lang).length;
              return (
                <button
                  key={lang}
                  onClick={() => setActiveFilter(lang)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
                    activeFilter === lang
                      ? 'bg-yellow-400 text-black shadow-sm'
                      : 'bg-gray-100 dark:bg-[#1F1F23] text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#27272A]'
                  }`}
                >
                  {lang} ({count})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Course List */}
      <div className="flex-1 overflow-y-auto p-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin w-6 h-6 border-2 border-yellow-400 border-t-transparent rounded-full mb-3" />
            <p className="text-sm text-gray-500 dark:text-gray-400">Loading courses...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-[#1F1F23] flex items-center justify-center mb-3">
              <BookOpen className="w-6 h-6 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {searchTerm ? 'No courses found' : 'No courses available'}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              {searchTerm ? 'Try a different search term' : 'Check back later for new courses'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredCourses.map(course => {
              const isSelected = selectedCourse?.id === course.id;
              const isSelecting = selecting === course.id;
              const level = levelConfig[course.level];

              return (
                <button
                  key={course.id}
                  onClick={() => handleCourseSelect(course)}
                  disabled={isSelecting}
                  className={`w-full text-left p-3.5 rounded-xl transition-all border ${
                    isSelected
                      ? 'bg-yellow-50 dark:bg-yellow-500/10 border-yellow-400 shadow-sm shadow-yellow-400/20'
                      : 'bg-white dark:bg-[#18181B] border-gray-200 dark:border-[#27272A] hover:border-gray-300 dark:hover:border-[#3F3F46] hover:shadow-sm'
                  }`}
                >
                  <div className="flex gap-3">
                    {/* Language Badge */}
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold transition-colors ${
                      isSelected
                        ? 'bg-yellow-400 text-black'
                        : 'bg-gray-100 dark:bg-[#27272A] text-gray-700 dark:text-gray-300'
                    }`}>
                      {course.languageTaught.substring(0, 2).toUpperCase()}
                    </div>

                    {/* Course Info */}
                    <div className="flex-1 min-w-0">
                      {/* Title Row */}
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white leading-snug line-clamp-2">
                          {course.title}
                        </h4>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-yellow-400 flex items-center justify-center flex-shrink-0">
                            <Check className="w-3 h-3 text-black" />
                          </div>
                        )}
                        {isSelecting && (
                          <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                            <div className="w-4 h-4 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                      </div>

                      {/* Description */}
                      {course.shortDescription && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2 leading-relaxed">
                          {course.shortDescription}
                        </p>
                      )}

                      {/* Meta Row */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-2">
                        <span className={`px-2 py-0.5 text-[10px] font-medium rounded-md ${level.color}`}>
                          {level.label}
                        </span>
                        <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-[#27272A] rounded-md">
                          <Users className="w-3 h-3" />
                          {course._count.enrollments} enrolled
                        </span>
                        <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-[#27272A] rounded-md">
                          <GraduationCap className="w-3 h-3" />
                          {course.creator.firstName} {course.creator.lastName}
                        </span>
                      </div>

                      {/* Tags */}
                      {course.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {course.tags.slice(0, 3).map((tag, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-[#1F1F23] rounded border border-gray-200 dark:border-[#27272A]"
                            >
                              <Tag className="w-2.5 h-2.5" />
                              {tag}
                            </span>
                          ))}
                          {course.tags.length > 3 && (
                            <span className="text-[10px] text-gray-400 dark:text-gray-500 py-0.5">
                              +{course.tags.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Course Summary */}
      {selectedCourse && (
        <div className="p-3 border-t border-gray-200 dark:border-[#1F1F23] bg-white dark:bg-[#0E0E10]">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-500/10 dark:to-amber-500/10 border border-yellow-200 dark:border-yellow-500/20">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                Learning: {selectedCourse.languageTaught}
              </p>
              <p className="text-[10px] text-gray-600 dark:text-gray-400">
                AI personalized for this course
              </p>
            </div>
            <button
              onClick={() => setSelectedCourse(null)}
              className="text-[10px] text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 underline"
            >
              Change
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
