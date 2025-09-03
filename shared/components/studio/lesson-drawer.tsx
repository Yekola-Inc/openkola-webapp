"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardBody } from "@heroui/card";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Switch } from "@heroui/switch";
import { Button } from "@/shared/components/ui/button";
import { Icons, LoadingSpinner } from "@/shared/components/icons";
import { useTranslations } from "next-intl";
import { CreateLessonInput } from "@/modules/studio/studio.service";
import { RichEditor } from "@/components/studio/rich-editor";
import { useRichEditor } from "@/hooks/use-rich-editor";
import { LessonMediaManager } from "@/components/studio/lesson-media-manager";

// ========================================
// TYPES
// ========================================

interface LessonDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateLessonInput) => Promise<void>;
  initialData?: Partial<CreateLessonInput>;
  mode: "create" | "edit";
  moduleId: string;
  courseId?: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  content?: string;
  type?: string;
  order?: string;
  duration?: string;
  general?: string;
}

// ========================================
// CONSTANTES
// ========================================

const LESSON_TYPES = [
  { key: "TEXT", label: "Texte/Lecture" },
  { key: "VIDEO", label: "Vidéo" },
  { key: "AUDIO", label: "Audio" },
  { key: "QUIZ", label: "Quiz" },
  { key: "INTERACTIVE", label: "Interactif" },
];

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function LessonDrawer({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  mode,
  moduleId,
  courseId 
}: LessonDrawerProps) {
  const [formData, setFormData] = useState<Partial<CreateLessonInput>>({
    moduleId,
    type: "TEXT" as const,
    order: 0,
    isPreview: false,
    ...initialData
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const t = useTranslations();

  // Hook pour l'éditeur riche
  const richEditor = useRichEditor({
    initialContent: formData.content || "",
  });

  // Réinitialiser le formulaire quand on change de mode ou de données initiales
  useEffect(() => {
    if (isOpen) {
      const newData = {
        moduleId,
        type: "TEXT" as const,
        order: 0,
        isPreview: false,
        ...initialData
      };
      setFormData(newData);
      richEditor.setContent(newData.content || "");
      setErrors({});
    }
  }, [isOpen, initialData, moduleId]); // Retirer richEditor des dépendances

  // Fonction stable pour mettre à jour le contenu
  const updateContent = useCallback((content: string) => {
    setFormData(prev => ({ ...prev, content }));
  }, []);

  // Synchroniser le contenu de l'éditeur with the formData
  useEffect(() => {
    updateContent(richEditor.content);
  }, [richEditor.content, updateContent]);

  const handleInputChange = useCallback((field: keyof CreateLessonInput, value: any) => {
    console.log(`LessonDrawer - handleInputChange: ${field} =`, value);
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      console.log("LessonDrawer - formData updated:", newData);
      return newData;
    });
    // Effacer l'erreur du champ modifié
    setErrors(prev => {
      if (prev[field as keyof FormErrors]) {
        return { ...prev, [field]: undefined };
      }
      return prev;
    });
  }, []);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title?.trim()) {
      newErrors.title = "Le titre est requis";
    } else if (formData.title.length > 200) {
      newErrors.title = "Le titre ne peut pas dépasser 200 caractères";
    }

    if (!formData.content?.trim()) {
      newErrors.content = "Le contenu est requis";
    }

    if (!formData.type) {
      newErrors.type = "Le type de contenu est requis";
    }

    if (formData.description && formData.description.length > 1000) {
      newErrors.description = "La description ne peut pas dépasser 1000 caractères";
    }

    if (formData.order !== undefined && formData.order < 0) {
      newErrors.order = "L'ordre doit être un nombre positif";
    }

    if (formData.duration !== undefined && formData.duration <= 0) {
      newErrors.duration = "La durée doit être positive";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      await onSubmit(formData as CreateLessonInput);
      onClose();
    } catch (error: any) {
      console.error("Erreur:", error);
      setErrors({ general: error.message || "Erreur lors de l'opération" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Overlay sans blur */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div className={`fixed right-0 top-0 h-full w-full max-w-2xl bg-white dark:bg-[#0E0E13] border-l border-gray-200 dark:border-[#27272A] z-50 transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-[#27272A]">
          <div>
            <h2 className="text-2xl font-light text-black dark:text-white tracking-tight">
              {mode === "create" ? "New Lesson" : "Edit Lesson"}
            </h2>
            <p className="text-gray-500 dark:text-[#71717A] font-light mt-1">
              {mode === "create" 
                ? "Add a new lesson to this module"
                : "Edit the information for this lesson"
              }
            </p>
          </div>
          <Button
            variant="ghost"
            onClick={onClose}
            startContent={<Icons.close className="w-5 h-5" />}
          />
        </div>

        {/* Content avec scroll */}
        <div className="flex-1 overflow-y-auto max-h-[calc(100vh-80px)]">
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Informations générales */}
            <div className="space-y-4">
              <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
                Informations générales
              </h3>
              
              <Input
                label="Titre de la leçon"
                placeholder="Ex: Les salutations en Swahili"
                value={formData.title || ""}
                onValueChange={(value) => handleInputChange("title", value)}
                isInvalid={!!errors.title}
                errorMessage={errors.title}
                isRequired
                classNames={{
                  inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
                }}
              />

              <Input
                label="Description (optionnelle)"
                placeholder="Décrivez brièvement le contenu de cette leçon..."
                value={formData.description || ""}
                onValueChange={(value) => handleInputChange("description", value)}
                isInvalid={!!errors.description}
                errorMessage={errors.description}
                classNames={{
                  inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] min-h-[80px]",
                  input: "min-h-[60px]"
                }}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Type de contenu"
                  selectedKeys={formData.type ? [formData.type] : []}
                  onSelectionChange={(keys) => handleInputChange("type", Array.from(keys)[0])}
                  isInvalid={!!errors.type}
                  errorMessage={errors.type}
                  isRequired
                  classNames={{
                    trigger: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
                  }}
                >
                  {LESSON_TYPES.map((type) => (
                    <SelectItem key={type.key}>{type.label}</SelectItem>
                  ))}
                </Select>

                <Input
                  label="Ordre"
                  placeholder="Position (ex: 1, 2, 3...)"
                  type="number"
                  value={formData.order?.toString() || "0"}
                  onValueChange={(value) => handleInputChange("order", parseInt(value) || 0)}
                  isInvalid={!!errors.order}
                  errorMessage={errors.order}
                  classNames={{
                    inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
                  }}
                />
              </div>

              <Input
                label="Durée estimée (optionnelle)"
                placeholder="Durée en minutes"
                type="number"
                value={formData.duration?.toString() || ""}
                onValueChange={(value) => handleInputChange("duration", value ? parseInt(value) : undefined)}
                isInvalid={!!errors.duration}
                errorMessage={errors.duration}
                description="Durée estimée pour compléter cette leçon"
                classNames={{
                  inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
                }}
              />
            </div>

            {/* Contenu */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
                  Contenu de la leçon
                </h3>
                {richEditor.hasChanges && (
                  <span className="text-sm text-gray-600 dark:text-[#71717A] font-light">
                    • Non sauvegardé
                  </span>
                )}
              </div>

              <div className={errors.content ? "border border-gray-300 dark:border-[#27272A] rounded-lg" : ""}>
                <RichEditor
                  content={richEditor.content}
                  onChange={richEditor.handleContentChange}
                  placeholder="Rédigez le contenu de votre leçon avec notre éditeur avancé..."
                  className="min-h-[300px]"
                />
              </div>
              
              {errors.content && (
                <p className="text-sm text-gray-600 dark:text-[#71717A] font-light">
                  {errors.content}
                </p>
              )}
              
              <p className="text-xs text-gray-500 dark:text-[#71717A] font-light">
                Utilisez la barre d'outils pour formater votre contenu, insérer des images, vidéos et liens.
              </p>
            </div>

            {/* Médias */}
            <div className="space-y-4">
              <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
                Médias attachés
              </h3>
              
              <LessonMediaManager
                lessonId={mode === "edit" ? (initialData as any)?.id : undefined}
                courseId={courseId}
                onMediaSelect={(media) => {
                  console.log("Média sélectionné:", media);
                  // TODO: Handle la sélection des médias
                }}
              />
            </div>

            {/* Options */}
            <div className="space-y-4">
              <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
                Options
              </h3>

              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#18181B]/50 rounded-lg">
                <div>
                  <h4 className="font-medium text-black dark:text-white">
                    Leçon d'aperçu
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
                    Accessible gratuitement pour prévisualiser le cours
                  </p>
                </div>
                <Switch
                  isSelected={formData.isPreview}
                  onValueChange={(value) => handleInputChange("isPreview", value)}
                  classNames={{
                    wrapper: "group-data-[selected=true]:bg-gray-600 dark:group-data-[selected=true]:bg-gray-400"
                  }}
                />
              </div>
            </div>

            {/* Message d'erreur général */}
            {errors.general && (
              <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
                <CardBody className="p-4">
                  <div className="flex items-center space-x-2 text-gray-600 dark:text-[#71717A]">
                    <Icons.warning className="w-5 h-5 flex-shrink-0" />
                    <span className="font-light">{errors.general}</span>
                  </div>
                </CardBody>
              </Card>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200 dark:border-[#27272A]">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                isLoading={isSubmitting}
                startContent={!isSubmitting ? (
                  mode === "create" ? <Icons.plus className="w-4 h-4" /> : <Icons.check className="w-4 h-4" />
                ) : undefined}
              >
                {isSubmitting 
                  ? mode === "create" ? "Création..." : "Sauvegarde..."
                  : mode === "create" ? "Create Lesson" : "Save"
                }
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}