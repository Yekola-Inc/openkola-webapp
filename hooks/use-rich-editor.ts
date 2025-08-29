"use client";

import { useState } from "react";

interface UseRichEditorOptions {
  initialContent?: string;
  onSave?: (content: string) => Promise<void>;
  autosave?: boolean;
  autosaveInterval?: number;
}

interface UseRichEditorReturn {
  content: string;
  setContent: (content: string) => void;
  handleContentChange: (content: string) => void;
  save: () => Promise<void>;
  isSaving: boolean;
  hasChanges: boolean;
  uploadImage: (file: File) => Promise<string>;
}

export function useRichEditor(options: UseRichEditorOptions = {}): UseRichEditorReturn {
  const [content, setContent] = useState(options.initialContent || "");
  const [initialContent] = useState(options.initialContent || "");
  const [isSaving, setIsSaving] = useState(false);

  const hasChanges = content !== initialContent;

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
  };

  const save = async () => {
    if (!options.onSave || !hasChanges) return;
    
    setIsSaving(true);
    try {
      await options.onSave(content);
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", "image");

    try {
      const response = await fetch("/api/v1/upload/media", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de l'upload");
      }

      const data = await response.json();
      return data.file.url;
    } catch (error) {
      console.error("Erreur upload image:", error);
      throw error;
    }
  };

  return {
    content,
    setContent,
    handleContentChange,
    save,
    isSaving,
    hasChanges,
    uploadImage,
  };
}