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
  title = "Recommandé pour vous",
  subtitle = "Basé sur votre activité et vos préférences",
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

      const response = await fetch(`/api/recommendations?${params}`, {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.recommendations || []);
      } else {
        setError("Erreur lors du chargement des recommandations");
      }
    } catch (error) {
      console.error("Erreur recommandations:", error);
      setError("Erreur de connexion");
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

      const response = await fetch(`/api/courses/${courseId}/enroll`, {
        method: "POST",
        credentials: "include"
      });

      if (response.ok) {
        // Optionnel: rediriger vers le cours ou afficher un message de succès
        window.location.href = `/learn/courses/${courseId}`;
      } else {
        const data = await response.json();
        alert(data.error || "Erreur lors de l'inscription");
      }
    } catch (error) {
      console.error("Erreur inscription:", error);
      alert("Erreur de connexion");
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
            <p className="text-gray-600 dark:text-gray-400">
              Chargement des recommandations...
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
              <h3 className="font-semibold text-lg mb-2">Erreur de chargement</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
              <Button
                variant="outline"
                onClick={loadRecommendations}
                size="sm"
              >
                <Icons.rotateRight className="w-4 h-4 mr-2" />
                Réessayer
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
              <h3 className="font-semibold text-lg mb-2">Aucune recommandation</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Inscrivez-vous à quelques cours pour recevoir des recommandations personnalisées.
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
    <section className={`py-8 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-ai-title font-bold text-black dark:text-white mb-1">
            {title}
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            {subtitle}
          </p>
        </div>

        {recommendations.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={loadRecommendations}
            className="text-ai hover:text-ai/80"
          >
            <Icons.rotateRight className="w-4 h-4 mr-2" />
            Actualiser
          </Button>
        )}
      </div>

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

      {/* Footer avec lien vers plus de cours */}
      {recommendations.length > 0 && (
        <div className="text-center mt-8">
          <Button
            as="a"
            href="/catalog"
            variant="outline"
            size="lg"
          >
            Voir tous les cours
            <Icons.chevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}
    </section>
  );
}