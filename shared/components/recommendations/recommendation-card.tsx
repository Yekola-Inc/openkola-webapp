"use client";

import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Avatar } from "@heroui/avatar";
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
// COMPOSANT PRINCIPAL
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
        return "Débutant";
      case "INTERMEDIATE":
        return "Intermédiaire";
      case "ADVANCED":
        return "Avancé";
      default:
        return level;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "LANGUAGE":
        return "Langue";
      case "CULTURE":
        return "Culture";
      case "OTHER":
        return "Autre";
      default:
        return type;
    }
  };

  return (
    <Card
      className={`h-full hover:shadow-lg transition-all duration-300 cursor-pointer border ${
        isHovered 
          ? "border-ai/30 shadow-ai/10" 
          : "border-gray-200 dark:border-gray-800"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/courses/${recommendation.id}`} className="block h-full">
        <CardBody className="p-0 h-full flex flex-col">
          {/* Image de couverture */}
          <div className="relative h-40 w-full bg-gradient-to-br from-ai/10 to-ai/30 flex-shrink-0">
            {recommendation.coverImage ? (
              <img
                src={recommendation.coverImage}
                alt={recommendation.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Icons.bookOpen className="w-12 h-12 text-ai/40" />
              </div>
            )}
            
            {/* Score de recommandation */}
            {recommendation.score > 0 && (
              <div className="absolute top-3 right-3">
                <Chip
                  size="sm"
                  color="secondary"
                  variant="solid"
                  className="text-xs font-medium bg-ai text-white"
                >
                  {Math.round(recommendation.score)}% match
                </Chip>
              </div>
            )}

            {/* Badges de niveau et type */}
            <div className="absolute top-3 left-3 flex gap-2">
              <Chip
                size="sm"
                color={getLevelColor(recommendation.level)}
                variant="flat"
                className="text-xs"
              >
                {getLevelLabel(recommendation.level)}
              </Chip>
              <Chip
                size="sm"
                color="primary"
                variant="flat"
                className="text-xs"
              >
                {getTypeLabel(recommendation.type)}
              </Chip>
            </div>
          </div>

          {/* Contenu */}
          <div className="p-4 flex-1 flex flex-col">
            {/* Titre et rating */}
            <div className="mb-3">
              <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white line-clamp-2 mb-2">
                {recommendation.title}
              </h3>
              
              <div className="flex items-center gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <Icons.star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="font-medium">{recommendation.rating.toFixed(1)}</span>
                </div>
                <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                  <Icons.users className="w-4 h-4" />
                  <span>{recommendation.enrollmentsCount} étudiants</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-4 flex-1">
              {recommendation.shortDescription || recommendation.description}
            </p>

            {/* Raisons de recommandation */}
            {recommendation.reasons.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-1 mb-2">
                  <Icons.target className="w-4 h-4 text-ai" />
                  <span className="text-sm font-medium text-ai">Recommandé car:</span>
                </div>
                <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                  {recommendation.reasons.slice(0, 2).map((reason, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-ai mt-0.5">•</span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Footer avec instructeur et bouton */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <Avatar
                  size="sm"
                  name={`${recommendation.creator.firstName || ""} ${recommendation.creator.lastName || ""}`.trim()}
                  className="w-6 h-6 text-xs"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
                  {`${recommendation.creator.firstName || ""} ${recommendation.creator.lastName || ""}`.trim() || "Instructeur"}
                </span>
              </div>

              {onEnroll && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleEnroll}
                  isLoading={isEnrolling}
                  className="text-xs px-3 py-1"
                >
                  {isEnrolling ? "Inscription..." : "S'inscrire"}
                </Button>
              )}
            </div>
          </div>
        </CardBody>
      </Link>
    </Card>
  );
}