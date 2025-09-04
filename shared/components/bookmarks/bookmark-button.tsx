"use client";

import { useState, useEffect } from "react";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { useAuth } from "@/contexts/auth-context";

// ========================================
// TYPES
// ========================================

interface BookmarkButtonProps {
  courseId: string;
  size?: "sm" | "md" | "lg";
  variant?: "ghost" | "outline" | "primary";
  showLabel?: boolean;
  className?: string;
  onBookmarkChange?: (isBookmarked: boolean) => void;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function BookmarkButton({
  courseId,
  size = "sm",
  variant = "ghost",
  showLabel = false,
  className = "",
  onBookmarkChange
}: BookmarkButtonProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);

  const { user } = useAuth();

  // ========================================
  // VÉRIFICATION DU STATUT BOOKMARK
  // ========================================

  useEffect(() => {
    if (!user || !courseId) return;

    checkBookmarkStatus();
  }, [user, courseId]);

  const checkBookmarkStatus = async () => {
    try {
      setIsCheckingStatus(true);
      const response = await fetch(`/api/v1/bookmarks/${courseId}`, {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setIsBookmarked(data.isBookmarked);
      }
    } catch (error) {
      console.error("Erreur vérification bookmark:", error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  // ========================================
  // GESTION DU BOOKMARK
  // ========================================

  const handleBookmarkToggle = async () => {
    if (!user) {
      // Rediriger vers la connexion ou afficher un message
      alert("Connectez-vous pour ajouter des cours à vos favoris");
      return;
    }

    if (isLoading) return;

    try {
      setIsLoading(true);

      if (isBookmarked) {
        // Delete le bookmark
        const response = await fetch(`/api/v1/bookmarks?courseId=${courseId}`, {
          method: "DELETE",
          credentials: "include"
        });

        if (response.ok) {
          setIsBookmarked(false);
          onBookmarkChange?.(false);
        } else {
          const data = await response.json();
          throw new Error(data.error || "Erreur lors de la suppression");
        }
      } else {
        // Ajouter le bookmark
        const response = await fetch("/api/v1/bookmarks", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ courseId }),
          credentials: "include"
        });

        if (response.ok) {
          setIsBookmarked(true);
          onBookmarkChange?.(true);
        } else {
          const data = await response.json();
          throw new Error(data.error || "Erreur lors de l'ajout");
        }
      }
    } catch (error: any) {
      console.error("Erreur bookmark:", error);
      alert(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ========================================
  // RENDU
  // ========================================

  if (!user || isCheckingStatus) {
    return null; // Ou un skeleton loader
  }

  const getIconSize = () => {
    switch (size) {
      case "lg": return "w-5 h-5";
      case "md": return "w-4 h-4";
      case "sm": return "w-4 h-4";
      default: return "w-4 h-4";
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleBookmarkToggle}
      isLoading={isLoading}
      className={className}
      startContent={
        !isLoading && (
          <Icons.heart
            className={`${getIconSize()} transition-colors ${
              isBookmarked 
                ? "text-red-500 fill-current" 
                : "text-gray-500 hover:text-red-500"
            }`}
          />
        )
      }
    >
      {showLabel && (
        <span className="hidden sm:inline">
          {isBookmarked ? "Retiré des favoris" : "Ajouter aux favoris"}
        </span>
      )}
    </Button>
  );
}