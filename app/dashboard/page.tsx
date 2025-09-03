"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Progress } from "@heroui/progress";
import { Chip } from "@heroui/chip";
import { Tabs, Tab } from "@heroui/tabs";
import { RecommendationsSection } from "@/shared/components/recommendations/recommendations-section";

// ========================================
// TYPES
// ========================================

interface EnrolledCourse {
  id: string;
  title: string;
  description: string;
  coverImage?: string;
  thumbnail?: string;
  level: string;
  languageTaught: string;
  creator: {
    firstName?: string;
    lastName?: string;
  };
  enrollmentDate: string;
  progress: {
    completedLessons: number;
    totalLessons: number;
    percentage: number;
    lastAccessed?: string;
  };
}

interface UserStats {
  totalCoursesEnrolled: number;
  coursesCompleted: number;
  coursesInProgress: number;
  totalHoursLearned: number;
  currentStreak: number;
  longestStreak: number;
}

interface Certificate {
  id: string;
  certificateNumber: string;
  issuedAt: string;
  completedAt: string;
  finalScore?: number;
  course: {
    id: string;
    title: string;
    coverImage?: string;
    type: string;
    languageTaught: string;
    level: string;
    instructor: string;
  };
}

// ========================================
// MAIN COMPONENT
// ========================================

export default function DashboardPage() {
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);

      const [coursesResponse, statsResponse, certificatesResponse] = await Promise.all([
        fetch("/api/v1/user/enrolled-courses", { credentials: "include" }),
        fetch("/api/v1/user/stats", { credentials: "include" }),
        fetch("/api/v1/user/certificates", { credentials: "include" })
      ]);

      if (coursesResponse.ok) {
        const coursesData = await coursesResponse.json();
        setEnrolledCourses(coursesData.courses || []);
      }

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setUserStats(statsData);
      }

      if (certificatesResponse.ok) {
        const certificatesData = await certificatesResponse.json();
        setCertificates(certificatesData.certificates || []);
      }
    } catch (error) {
      console.error("Dashboard loading error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getFilteredCourses = () => {
    switch (activeTab) {
      case "completed":
        return enrolledCourses.filter(course => course.progress.percentage === 100);
      case "in-progress":
        return enrolledCourses.filter(course => course.progress.percentage > 0 && course.progress.percentage < 100);
      case "not-started":
        return enrolledCourses.filter(course => course.progress.percentage === 0);
      default:
        return enrolledCourses;
    }
  };

  const getDifficultyLabel = (level: string) => {
    switch (level) {
      case "BEGINNER": return "Beginner";
      case "INTERMEDIATE": return "Intermediate";
      case "ADVANCED": return "Advanced";
      default: return level;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const getProgressColor = (percentage: number) => {
    if (percentage === 0) return "default";
    if (percentage < 50) return "warning";
    if (percentage < 100) return "primary";
    return "success";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0E0E13] flex items-center justify-center transition-colors duration-200">
        <div className="flex flex-col items-center gap-6">
          <div className="animate-spin h-6 w-6 border border-black dark:border-white border-t-transparent rounded-full"></div>
          <p className="text-gray-500 dark:text-[#71717A] font-light text-lg tracking-wide">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#0E0E13] transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6 py-16">
        {/* Header - Vapi inspired minimal style */}
        <div className="mb-20">
          <div className="max-w-3xl">
            <h1 className="text-6xl font-light tracking-tighter text-black dark:text-white mb-6 leading-[1.1]">
              Dashboard
            </h1>
            <p className="text-xl text-gray-600 dark:text-[#A1A1AA] font-light leading-relaxed">
              Welcome back, {user?.firstName || 'there'}. Track your learning progress and continue your journey.
            </p>
          </div>
        </div>

        {/* Stats Grid - Vapi minimal style */}
        {userStats && (
          <div className="mb-20">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-gray-200 dark:bg-[#27272A] rounded-lg overflow-hidden">
              <div className="bg-white dark:bg-[#0E0E13] p-8 hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200">
                <div className="text-4xl font-light text-black dark:text-white mb-2 tracking-tight">
                  {userStats.totalCoursesEnrolled}
                </div>
                <div className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                  Enrolled
                </div>
              </div>
              
              <div className="bg-white dark:bg-[#0E0E13] p-8 hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200">
                <div className="text-4xl font-light text-black dark:text-white mb-2 tracking-tight">
                  {userStats.coursesCompleted}
                </div>
                <div className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                  Completed
                </div>
              </div>
              
              <div className="bg-white dark:bg-[#0E0E13] p-8 hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200">
                <div className="text-4xl font-light text-black dark:text-white mb-2 tracking-tight">
                  {userStats.coursesInProgress}
                </div>
                <div className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                  In Progress
                </div>
              </div>
              
              <div className="bg-white dark:bg-[#0E0E13] p-8 hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200">
                <div className="text-4xl font-light text-black dark:text-white mb-2 tracking-tight">
                  {userStats.totalHoursLearned}h
                </div>
                <div className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                  Hours Learned
                </div>
              </div>
            </div>
          </div>
        )}

        {/* My Courses - Vapi minimal style */}
        <div className="mb-20">
          <div className="mb-12">
            <h2 className="text-3xl font-light text-black dark:text-white mb-4 tracking-tight">
              My Courses
            </h2>
          </div>
          
          {enrolledCourses.length > 0 ? (
            <>
              {/* Vapi-style minimal tabs */}
              <div className="flex flex-wrap gap-2 mb-8 border-b border-gray-200 dark:border-[#27272A] pb-4">
                {[
                  { key: 'all', label: `All (${enrolledCourses.length})` },
                  { key: 'in-progress', label: `In Progress (${enrolledCourses.filter(c => c.progress.percentage > 0 && c.progress.percentage < 100).length})` },
                  { key: 'completed', label: `Completed (${enrolledCourses.filter(c => c.progress.percentage === 100).length})` },
                  { key: 'not-started', label: `Not Started (${enrolledCourses.filter(c => c.progress.percentage === 0).length})` },
                  { key: 'certificates', label: `Certificates (${certificates.length})` }
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-4 py-2 text-sm font-medium tracking-wide transition-colors duration-200 ${
                      activeTab === tab.key 
                        ? 'text-black dark:text-white bg-gray-100 dark:bg-[#18181B]' 
                        : 'text-gray-500 dark:text-[#71717A] hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#18181B]/50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === "certificates" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      onClick={() => router.push(`/certificate/${cert.id}`)}
                      className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:border-gray-300 dark:hover:border-[#3F3F46] transition-all duration-200 cursor-pointer group overflow-hidden"
                    >
                      <div className="aspect-[16/9] bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 relative overflow-hidden flex items-center justify-center">
                        <Icons.award className="w-16 h-16 text-amber-500" />
                        <div className="absolute top-4 right-4">
                          <div className="px-2 py-1 text-xs font-medium tracking-wider uppercase bg-amber-500 text-white rounded">
                            Certificate
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-6">
                        <h3 className="text-lg font-light text-black dark:text-white mb-3 tracking-tight">
                          {cert.course.title}
                        </h3>
                        
                        <div className="flex items-center gap-3 mb-4">
                          <span className="text-xs text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                            {getDifficultyLabel(cert.course.level)}
                          </span>
                          <div className="w-1 h-1 bg-gray-300 dark:bg-[#52525B] rounded-full" />
                          <span className="text-xs text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                            {cert.course.languageTaught}
                          </span>
                        </div>

                        {cert.finalScore && (
                          <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm text-gray-500 dark:text-[#71717A] font-medium">Final Score</span>
                              <span className="text-sm font-medium text-black dark:text-white">{Math.round(cert.finalScore)}%</span>
                            </div>
                          </div>
                        )}

                        <div className="text-xs text-gray-400 dark:text-[#71717A] space-y-1">
                          <p>Completed {formatDate(cert.completedAt)}</p>
                          <p>Certificate #{cert.certificateNumber}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {getFilteredCourses().map((course) => (
                    <div
                      key={course.id}
                      onClick={() => router.push(`/courses/${course.id}`)}
                      className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:border-gray-300 dark:hover:border-[#3F3F46] transition-all duration-200 cursor-pointer group overflow-hidden"
                    >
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
                        
                        <div className="absolute top-4 right-4">
                          <div className={`px-2 py-1 text-xs font-medium tracking-wider uppercase rounded ${
                            course.progress.percentage === 100 ? 'bg-black text-white dark:bg-white dark:text-black' :
                            course.progress.percentage > 0 ? 'bg-gray-200 dark:bg-[#27272A] text-black dark:text-white' :
                            'bg-white dark:bg-[#18181B] text-gray-500 dark:text-[#71717A] border border-gray-200 dark:border-[#27272A]'
                          }`}>
                            {course.progress.percentage === 100 ? 'Complete' :
                             course.progress.percentage > 0 ? 'In Progress' : 'New'}
                          </div>
                        </div>
                      </div>
                      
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

                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-500 dark:text-[#71717A] font-medium">Progress</span>
                            <span className="text-sm font-medium text-black dark:text-white">{course.progress.percentage}%</span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-[#27272A] h-1 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-black dark:bg-white transition-all duration-300"
                              style={{ width: `${course.progress.percentage}%` }}
                            />
                          </div>
                          <p className="text-xs text-gray-500 dark:text-[#71717A] mt-2 font-medium">
                            {course.progress.completedLessons} of {course.progress.totalLessons} lessons
                          </p>
                        </div>

                        <div className="text-xs text-gray-400 dark:text-[#71717A] space-y-1">
                          <p>Enrolled {formatDate(course.enrollmentDate)}</p>
                          {course.progress.lastAccessed && (
                            <p>Last accessed {formatDate(course.progress.lastAccessed)}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Empty state for certificates */}
              {activeTab === "certificates" && certificates.length === 0 && (
                <div className="text-center py-16">
                  <Icons.award className="w-16 h-16 text-gray-300 dark:text-[#52525B] mx-auto mb-6" />
                  <h3 className="text-2xl font-light text-black dark:text-white mb-3 tracking-tight">
                    No certificates yet
                  </h3>
                  <p className="text-gray-500 dark:text-[#71717A] font-light text-lg leading-relaxed">
                    Complete your courses to earn certificates of completion
                  </p>
                </div>
              )}

              {/* Empty state for course filters */}
              {activeTab !== "certificates" && getFilteredCourses().length === 0 && activeTab !== "all" && (
                <div className="text-center py-16">
                  <Icons.bookOpen className="w-16 h-16 text-gray-300 dark:text-[#52525B] mx-auto mb-6" />
                  <h3 className="text-2xl font-light text-black dark:text-white mb-3 tracking-tight">
                    No courses in this category
                  </h3>
                  <p className="text-gray-500 dark:text-[#71717A] font-light text-lg leading-relaxed">
                    Continue learning to see your courses here
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <Icons.bookOpen className="w-20 h-20 text-gray-300 dark:text-[#52525B] mx-auto mb-8" />
              <h3 className="text-3xl font-light text-black dark:text-white mb-4 tracking-tight">
                No courses enrolled
              </h3>
              <p className="text-gray-500 dark:text-[#71717A] font-light text-lg leading-relaxed mb-8 max-w-md mx-auto">
                Start your learning journey by exploring our course catalog
              </p>
              <button
                onClick={() => router.push("/catalog")}
                className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors duration-200 text-sm font-medium tracking-wide"
              >
                Explore Catalog →
              </button>
            </div>
          )}
        </div>

        {/* Quick Actions - Vapi minimal style */}
        <div className="mb-20">
          <div className="border border-gray-200 dark:border-[#27272A] rounded-lg p-8 bg-white dark:bg-[#0E0E13] hover:border-gray-300 dark:hover:border-[#3F3F46] transition-colors duration-200">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div>
                <h2 className="text-2xl font-light text-black dark:text-white mb-3 tracking-tight">
                  Ready to learn?
                </h2>
                <p className="text-gray-600 dark:text-[#A1A1AA] text-lg font-light leading-relaxed">
                  Discover new courses or continue where you left off
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => router.push("/catalog")}
                  className="px-6 py-3 border border-gray-200 dark:border-[#27272A] text-black dark:text-white bg-white dark:bg-[#0E0E13] hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200 text-sm font-medium tracking-wide"
                >
                  Browse Catalog
                </button>
                {enrolledCourses.length > 0 && (
                  <button
                    onClick={() => {
                      const inProgressCourse = enrolledCourses.find(c => c.progress.percentage > 0 && c.progress.percentage < 100);
                      if (inProgressCourse) {
                        router.push(`/courses/${inProgressCourse.id}`);
                      } else {
                        router.push(`/courses/${enrolledCourses[0].id}`);
                      }
                    }}
                    className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors duration-200 text-sm font-medium tracking-wide"
                  >
                    Continue Learning →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations - Vapi minimal style */}
        {enrolledCourses.length > 0 && (
          <div className="mb-20">
            <div className="mb-12">
              <h2 className="text-3xl font-light text-black dark:text-white mb-4 tracking-tight">
                Recommended
              </h2>
              <p className="text-gray-600 dark:text-[#A1A1AA] text-lg font-light leading-relaxed">
                Based on your learning history and preferences
              </p>
            </div>
            <RecommendationsSection
              title=""
              subtitle=""
              limit={4}
              showEnrollButton={true}
            />
          </div>
        )}
      </div>
    </div>
  );
}