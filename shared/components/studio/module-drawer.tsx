"use client";

import { useState, useEffect } from "react";
import { Card, CardBody } from "@heroui/card";
import { Input } from "@heroui/input";
import { Button } from "@/shared/components/ui/button";
import { Icons, LoadingSpinner } from "@/shared/components/icons";
import { useTranslations } from "next-intl";
import { CreateModuleInput } from "@/modules/studio/studio.service";

// ========================================
// TYPES
// ========================================

interface ModuleDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateModuleInput) => Promise<void>;
  initialData?: Partial<CreateModuleInput>;
  mode: "create" | "edit";
  courseId: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  order?: string;
  general?: string;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function ModuleDrawer({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  mode,
  courseId 
}: ModuleDrawerProps) {
  const [formData, setFormData] = useState<Partial<CreateModuleInput>>({
    courseId,
    order: 0,
    ...initialData
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const t = useTranslations();

  // Réinitialiser le formulaire quand on change de mode ou de données initiales
  useEffect(() => {
    if (isOpen) {
      setFormData({
        courseId,
        order: 0,
        ...initialData
      });
      setErrors({});
    }
  }, [isOpen, initialData, courseId]);

  const handleInputChange = (field: keyof CreateModuleInput, value: any) => {
    console.log(`ModuleDrawer - handleInputChange: ${field} =`, value);
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      console.log("ModuleDrawer - formData updated:", newData);
      return newData;
    });
    // Effacer l'erreur du champ modifié
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title?.trim()) {
      newErrors.title = "Le titre est requis";
    } else if (formData.title.length > 200) {
      newErrors.title = "Le titre ne peut pas dépasser 200 caractères";
    }

    if (formData.description && formData.description.length > 1000) {
      newErrors.description = "La description ne peut pas dépasser 1000 caractères";
    }

    if (formData.order !== undefined && formData.order < 0) {
      newErrors.order = "L'ordre doit être un nombre positif";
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
      await onSubmit(formData as CreateModuleInput);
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
      <div className={`fixed right-0 top-0 h-full w-full max-w-xl bg-white dark:bg-[#0E0E13] border-l border-gray-200 dark:border-[#27272A] z-50 transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-[#27272A]">
          <div>
            <h2 className="text-2xl font-light text-black dark:text-white tracking-tight">
              {mode === "create" ? "New Module" : "Edit Module"}
            </h2>
            <p className="text-gray-500 dark:text-[#71717A] font-light mt-1">
              {mode === "create" 
                ? "Ajoutez un nouveau module à votre cours"
                : "Modifiez les informations de ce module"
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
            {/* Informations du module */}
            <div className="space-y-4">
              <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
                Informations du module
              </h3>
              
              <Input
                label="Titre du module"
                placeholder="Ex: Introduction au Swahili"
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
                placeholder="Décrivez ce que les apprenants vont découvrir dans ce module..."
                value={formData.description || ""}
                onValueChange={(value) => handleInputChange("description", value)}
                isInvalid={!!errors.description}
                errorMessage={errors.description}
                classNames={{
                  inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] min-h-[80px]",
                  input: "min-h-[60px]"
                }}
              />

              <Input
                label="Ordre"
                placeholder="Position du module in the cours (ex: 1, 2, 3...)"
                type="number"
                value={formData.order?.toString() || "0"}
                onValueChange={(value) => handleInputChange("order", parseInt(value) || 0)}
                isInvalid={!!errors.order}
                errorMessage={errors.order}
                description="L'ordre détermine la position du module in the cours"
                classNames={{
                  inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
                }}
              />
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
                  : mode === "create" ? "Create Module" : "Save"
                }
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}