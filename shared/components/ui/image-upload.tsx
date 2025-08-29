"use client";

import { useState, useRef } from "react";
import { Button } from "@/shared/components/ui/button";
import { Icons, LoadingSpinner } from "@/shared/components/icons";

interface ImageUploadProps {
  label: string;
  value?: string;
  onChange: (url: string) => void;
  accept?: string;
  maxSize?: number; // in MB
  aspectRatio?: "video" | "square" | "auto";
  className?: string;
}

export function ImageUpload({
  label,
  value,
  onChange,
  accept = "image/*",
  maxSize = 5,
  aspectRatio = "auto",
  className = ""
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getAspectRatioClasses = () => {
    switch (aspectRatio) {
      case "video":
        return "aspect-video";
      case "square":
        return "aspect-square";
      default:
        return "";
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size
    if (file.size > maxSize * 1024 * 1024) {
      setError(`La taille du fichier dépasse ${maxSize}MB`);
      return;
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Veuillez sélectionner un fichier image");
      return;
    }

    try {
      setIsUploading(true);
      setError(null);

      // Create FormData for upload
      const formData = new FormData();
      formData.append("file", file);

      // Upload to our API endpoint (to be created)
      const response = await fetch("/api/v1/upload/image", {
        method: "POST",
        body: formData,
        credentials: "include", // Include cookies for authentication
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Upload response error:", errorData);
        throw new Error(errorData.error || "Erreur lors de l'upload");
      }

      const result = await response.json();
      console.log("Upload successful:", result);
      
      if (!result.url) {
        throw new Error("URL d'image manquante dans la réponse");
      }
      
      onChange(result.url);
    } catch (error: any) {
      console.error("Upload error:", error);
      setError(error.message || "Erreur lors de l'upload");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    onChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <label className="text-sm font-ai-body font-medium text-black dark:text-white">
        {label}
      </label>
      
      {value ? (
        <div className="space-y-2">
          <div className={`relative border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-900 ${getAspectRatioClasses()}`}>
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
              onLoad={() => console.log("Image loaded successfully:", value)}
              onError={(e) => {
                console.error("Image failed to load:", value, e);
                setError("Erreur lors du chargement de l'image");
              }}
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRemove}
                className="bg-white/90 hover:bg-white"
              >
                <Icons.delete className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              Remplacer
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRemove}
              className="text-red-600 hover:text-red-700"
            >
              Delete
            </Button>
          </div>
        </div>
      ) : (
        <div
          className={`border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors cursor-pointer bg-gray-50/50 dark:bg-gray-900/50 ${getAspectRatioClasses()}`}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="flex flex-col items-center justify-center h-full min-h-[120px]">
            {isUploading ? (
              <>
                <LoadingSpinner className="w-8 h-8 text-ai mb-2" />
                <p className="text-sm font-ai-body text-gray-600 dark:text-gray-400">
                  Upload in progress...
                </p>
              </>
            ) : (
              <>
                <Icons.image className="w-8 h-8 text-gray-400 mb-2" />
                <p className="text-sm font-ai-body text-gray-600 dark:text-gray-400 mb-1">
                  Cliquez pour sélectionner une image
                </p>
                <p className="text-xs font-ai-body text-gray-500 dark:text-gray-500">
                  Maximum {maxSize}MB
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-red-600 text-sm font-ai-body">
          <Icons.warning className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileSelect}
        className="hidden"
        disabled={isUploading}
      />
    </div>
  );
}