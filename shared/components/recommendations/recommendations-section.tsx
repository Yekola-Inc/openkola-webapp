"use client";

import { useState, useEffect } from "react";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { RecommendationCard } from "./recommendation-card";
import { CourseRecommendation } from "@/lib/services/recommendation.service";
import { Spinner } from "@heroui/spinner";

// ========================================
// TYPES
// ========================================

interface RecommendationsSectionProps {
  title?: string;
  subtitle?: string;
  type?: "personalized" | "similar";
  courseId?: string; // Pour les recommandations similaires
  limit?: number;
  showEnrollButton?: boolean;
  className?: string;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function RecommendationsSection({
  title = "Recommended for You",
  subtitle = "Based on your activity and preferences",
  type = "personalized",
  courseId,
  limit = 6,
  showEnrollButton = true,
  className = ""
}: RecommendationsSectionProps) {
  const [recommendations, setRecommendations] = useState<CourseRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // ========================================
  // CHARGEMENT DES RECOMMANDATIONS
  // ========================================

  const loadRecommendations = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params = new URLSearchParams({
        type,
        limit: limit.toString(),
      });

      if (type === "similar" && courseId) {
        params.set("courseId", courseId);
      }

      const response = await fetch(`/api/v1/recommendations?${params}`, {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.recommendations || []);
      } else {
        setError("Error loading recommendations");
      }
    } catch (error) {
      console.error("Recommendations error:", error);
      setError("Connection error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, [type, courseId, limit]);

  // ========================================
  // GESTION DE L'INSCRIPTION
  // ========================================

  const handleEnroll = async (courseId: string) => {
    try {
      setIsEnrolling(courseId);

      const response = await fetch(`/api/v1/courses/${courseId}/enroll`, {
        method: "POST",
        credentials: "include"
      });

      if (response.ok) {
        // Optionnel: rediriger vers le cours ou afficher un message de succès
        window.location.href = `/courses/${courseId}`;
      } else {
        const data = await response.json();
        alert(data.error || "Enrollment error");
      }
    } catch (error) {
      console.error("Enrollment error:", error);
      alert("Connection error");
    } finally {
      setIsEnrolling(null);
    }
  };

  // ========================================
  // ÉTATS DE CHARGEMENT ET D'ERREUR
  // ========================================

  if (isLoading) {
    return (
      <section className={`py-8 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <Spinner size="lg" color="primary" />
            <p className="text-gray-500 dark:text-[#71717A] font-light text-lg tracking-wide">
              Loading recommendations...
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className={`py-8 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4 text-center">
            <Icons.error className="w-12 h-12 text-red-500" />
            <div>
              <h3 className="text-xl font-light text-black dark:text-white mb-2 tracking-tight">Loading Error</h3>
              <p className="text-gray-500 dark:text-[#71717A] font-light mb-4">{error}</p>
              <Button
                variant="outline"
                onClick={loadRecommendations}
                size="sm"
              >
                <Icons.rotateRight className="w-4 h-4 mr-2" />
                Retry
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (recommendations.length === 0) {
    return (
      <section className={`py-8 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4 text-center">
            <Icons.target className="w-12 h-12 text-gray-400" />
            <div>
              <h3 className="text-xl font-light text-black dark:text-white mb-2 tracking-tight">No Recommendations</h3>
              <p className="text-gray-500 dark:text-[#71717A] font-light">
                Enroll in some courses to receive personalized recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ========================================
  // RENDU PRINCIPAL
  // ========================================

  return (
    <section className={className}>
      {/* No extra header, title is handled by parent dashboard component */}

      {/* Grille de recommandations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommendations.map((recommendation) => (
          <RecommendationCard
            key={recommendation.id}
            recommendation={recommendation}
            onEnroll={showEnrollButton ? handleEnroll : undefined}
            isEnrolling={isEnrolling === recommendation.id}
          />
        ))}
      </div>

      {/* Footer with link to more courses */}
      {recommendations.length > 0 && (
        <div className="text-center mt-8">
          <button
            onClick={() => window.location.href = '/catalog'}
            className="px-6 py-3 border border-gray-200 dark:border-[#27272A] text-black dark:text-white bg-white dark:bg-[#0E0E13] hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200 text-sm font-medium tracking-wide"
          >
            View All Courses →
          </button>
        </div>
      )}
    </section>
  );
}