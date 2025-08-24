"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Textarea } from "@heroui/input";
import { Progress } from "@heroui/progress";
import { useAuth } from "@/contexts/auth-context";

// ========================================
// TYPES
// ========================================

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    name: string;
    avatar?: string;
  };
}

interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingCounts: Array<{
    rating: number;
    count: number;
  }>;
}

interface CourseReviewsProps {
  courseId: string;
  isEnrolled: boolean;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function CourseReviews({ courseId, isEnrolled }: CourseReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddReview, setShowAddReview] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 0,
    comment: ""
  });
  const [error, setError] = useState<string | null>(null);
  
  const { user } = useAuth();

  useEffect(() => {
    loadReviews();
  }, [courseId]);

  const loadReviews = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/courses/${courseId}/reviews`, {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews || []);
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Erreur chargement avis:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitReview = async () => {
    if (newReview.rating === 0 || newReview.comment.trim().length < 10) {
      setError("Veuillez donner une note et un commentaire d'au moins 10 caractères");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const response = await fetch(`/api/courses/${courseId}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          rating: newReview.rating,
          comment: newReview.comment.trim()
        }),
        credentials: "include"
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de l'envoi de l'avis");
      }

      // Recharger les avis
      await loadReviews();
      
      // Réinitialiser le formulaire
      setNewReview({ rating: 0, comment: "" });
      setShowAddReview(false);
    } catch (error: any) {
      console.error("Erreur envoi avis:", error);
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (rating: number, interactive = false, onRate?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && onRate && onRate(star)}
            disabled={!interactive}
            className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}`}
          >
            <Icons.star
              className={`w-5 h-5 ${
                star <= rating 
                  ? 'text-yellow-400 fill-yellow-400' 
                  : 'text-gray-300 dark:text-gray-600'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  if (isLoading) {
    return (
      <div className="py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-1/4" />
          <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/3" />
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="border border-gray-200 dark:border-gray-800 rounded-lg p-4">
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/4 mb-2" />
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-full mb-1" />
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-4">
      {/* Statistiques des avis */}
      {stats && (
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="text-center">
              <div className="text-3xl font-ai-title font-bold text-black dark:text-white">
                {stats.averageRating.toFixed(1)}
              </div>
              <div className="flex justify-center mb-1">
                {renderStars(Math.round(stats.averageRating))}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {stats.totalReviews} avis
              </div>
            </div>
            
            <div className="flex-1 space-y-2">
              {stats.ratingCounts.map(({ rating, count }) => (
                <div key={rating} className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400 w-8">
                    {rating}★
                  </span>
                  <Progress
                    value={stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0}
                    className="flex-1"
                    size="sm"
                    color="warning"
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400 w-8">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bouton pour ajouter un avis */}
      {user && isEnrolled && !showAddReview && (
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => setShowAddReview(true)}
            startContent={<Icons.star className="w-4 h-4" />}
          >
            Laisser un avis
          </Button>
        </div>
      )}

      {/* Formulaire d'ajout d'avis */}
      {showAddReview && (
        <Card className="border border-gray-200 dark:border-gray-800 mb-6">
          <CardHeader className="pb-3">
            <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
              Votre avis
            </h3>
          </CardHeader>
          <CardBody className="pt-0">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-ai-body font-medium text-black dark:text-white mb-2">
                  Note
                </label>
                {renderStars(newReview.rating, true, (rating) => 
                  setNewReview(prev => ({ ...prev, rating }))
                )}
              </div>

              <div>
                <Textarea
                  label="Commentaire"
                  placeholder="Partagez votre expérience avec ce cours..."
                  value={newReview.comment}
                  onValueChange={(value) => setNewReview(prev => ({ ...prev, comment: value }))}
                  minRows={3}
                  maxRows={6}
                  classNames={{
                    inputWrapper: "border-gray-300 dark:border-gray-600"
                  }}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Minimum 10 caractères ({newReview.comment.length}/1000)
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAddReview(false);
                    setNewReview({ rating: 0, comment: "" });
                    setError(null);
                  }}
                >
                  Annuler
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSubmitReview}
                  isLoading={isSubmitting}
                  disabled={newReview.rating === 0 || newReview.comment.trim().length < 10}
                >
                  Publier l'avis
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Liste des avis */}
      <div className="space-y-4">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <Card key={review.id} className="border border-gray-200 dark:border-gray-800">
              <CardBody className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                    {review.user.avatar ? (
                      <img
                        src={review.user.avatar}
                        alt={review.user.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <Icons.user className="w-5 h-5 text-gray-500" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-ai-body font-medium text-black dark:text-white">
                        {review.user.name}
                      </span>
                      {renderStars(review.rating)}
                      <span className="text-xs text-gray-500">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 font-ai-body">
                      {review.comment}
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))
        ) : (
          <div className="text-center py-8">
            <Icons.star className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 dark:text-gray-400 font-ai-body">
              Aucun avis pour le moment
            </p>
            {user && isEnrolled && (
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                Soyez le premier à donner votre avis !
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}