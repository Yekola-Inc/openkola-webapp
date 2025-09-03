"use client";

import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { CourseRecommendation } from "@/lib/services/recommendation.service";
import { useState } from "react";
import Link from "next/link";

// ========================================
// TYPES
// ========================================

interface RecommendationCardProps {
  recommendation: CourseRecommendation;
  onEnroll?: (courseId: string) => void;
  isEnrolling?: boolean;
}

// ========================================
// MAIN COMPONENT
// ========================================

export function RecommendationCard({
  recommendation,
  onEnroll,
  isEnrolling = false
}: RecommendationCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleEnroll = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (onEnroll) {
      onEnroll(recommendation.id);
    }
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case "BEGINNER":
        return "Beginner";
      case "INTERMEDIATE":
        return "Intermediate";
      case "ADVANCED":
        return "Advanced";
      default:
        return level;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "LANGUAGE":
        return "Language";
      case "CULTURE":
        return "Culture";
      case "OTHER":
        return "Other";
      default:
        return type;
    }
  };

  return (
    <Link href={`/courses/${recommendation.id}`}>
      <div
        className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] hover:border-gray-300 dark:hover:border-[#3F3F46] transition-all duration-200 cursor-pointer group overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="aspect-[16/9] bg-gray-50 dark:bg-[#18181B] relative overflow-hidden">
          {recommendation.coverImage ? (
            <img
              src={recommendation.coverImage}
              alt={recommendation.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <Icons.bookOpen className="w-12 h-12 text-gray-300 dark:text-[#52525B]" />
            </div>
          )}
          
          {/* Match percentage */}
          {recommendation.score > 0 && (
            <div className="absolute top-4 right-4">
              <div className="px-2 py-1 text-xs font-medium tracking-wider uppercase bg-black dark:bg-white text-white dark:text-black rounded">
                {Math.round(recommendation.score)}% match
              </div>
            </div>
          )}
        </div>
        
        <div className="p-6">
          <h3 className="text-lg font-light text-black dark:text-white mb-3 tracking-tight">
            {recommendation.title}
          </h3>
          
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
              {getLevelLabel(recommendation.level)}
            </span>
            <div className="w-1 h-1 bg-gray-300 dark:bg-[#52525B] rounded-full" />
            <span className="text-xs text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
              {getTypeLabel(recommendation.type)}
            </span>
          </div>

          <p className="text-sm text-gray-600 dark:text-[#A1A1AA] mb-4 font-light leading-relaxed line-clamp-2">
            {recommendation.shortDescription || recommendation.description}
          </p>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500 dark:text-[#71717A] font-medium">Rating</span>
              <div className="flex items-center gap-2">
                <Icons.star className="w-4 h-4 text-amber-400 fill-current" />
                <span className="text-sm font-medium text-black dark:text-white">{recommendation.rating.toFixed(1)}</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-[#71717A] mt-2 font-medium">
              {recommendation.enrollmentsCount} students enrolled
            </p>
          </div>

          <div className="flex items-center justify-between text-xs text-gray-400 dark:text-[#71717A]">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gray-200 dark:bg-[#27272A] rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-black dark:text-white">
                  {recommendation.creator.firstName?.charAt(0) || 'I'}
                </span>
              </div>
              <span className="font-medium">
                {`${recommendation.creator.firstName || ""} ${recommendation.creator.lastName || ""}`.trim() || "Instructor"}
              </span>
            </div>

            {onEnroll && (
              <button
                onClick={handleEnroll}
                disabled={isEnrolling}
                className="px-3 py-1 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors duration-200 text-xs font-medium tracking-wide disabled:opacity-50"
              >
                {isEnrolling ? "Enrolling..." : "Enroll →"}
              </button>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}