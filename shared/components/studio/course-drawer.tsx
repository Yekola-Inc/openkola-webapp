"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Switch } from "@heroui/switch";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { ImageUpload } from "@/shared/components/ui/image-upload";
import { useTranslations } from "next-intl";
import { CreateCourseInput } from "@/modules/studio/studio.service";

// ========================================
// TYPES
// ========================================

interface CourseDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateCourseInput) => Promise<void>;
  initialData?: Partial<CreateCourseInput>;
  mode: "create" | "edit";
}

interface FormErrors {
  title?: string;
  description?: string;
  shortDescription?: string;
  type?: string;
  languageTaught?: string;
  region?: string;
  tags?: string;
  level?: string;
  general?: string;
}

// ========================================
// CONSTANTES
// ========================================

const COURSE_TYPES = [
  { key: "LANGUAGE", label: "Apprentissage de langue" },
  { key: "CULTURE", label: "Culture et patrimoine" },
  { key: "OTHER", label: "Autre" },
];

const DIFFICULTY_LEVELS = [
  { key: "BEGINNER", label: "Débutant" },
  { key: "INTERMEDIATE", label: "Intermédiaire" },
  { key: "ADVANCED", label: "Avancé" },
];

const AFRICAN_LANGUAGES = [
  "Français", "Anglais", "Arabe", "Swahili", "Hausa", "Yoruba", "Igbo", 
  "Amharique", "Oromo", "Zulu", "Xhosa", "Afrikaans", "Shona", "Kikuyu",
  "Lingala", "Wolof", "Akan", "Ewe", "Bambara", "Fulfulde", "Somali"
];

const AFRICAN_REGIONS = [
  "Afrique de l'Ouest", "Afrique de l'Est", "Afrique du Nord", 
  "Afrique Centrale", "Afrique Australe"
];

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function CourseDrawer({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  mode 
}: CourseDrawerProps) {
  const [formData, setFormData] = useState<Partial<CreateCourseInput>>({
    type: "LANGUAGE",
    level: "BEGINNER",
    isFree: true,
    isPublic: false,
    tags: [],
    ...initialData
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tagsInput, setTagsInput] = useState("");
  
  const t = useTranslations();

  // Réinitialiser le formulaire quand on change de mode ou de données initiales
  useEffect(() => {
    if (isOpen) {
      setFormData({
        type: "LANGUAGE",
        level: "BEGINNER",
        isFree: true,
        isPublic: false,
        tags: [],
        ...initialData
      });
      setTagsInput(initialData?.tags?.join(", ") || "");
      setErrors({});
    }
  }, [isOpen, initialData]);

  const handleInputChange = (field: keyof CreateCourseInput, value: any) => {
    console.log(`CourseDrawer - handleInputChange: ${field} =`, value);
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      console.log("CourseDrawer - formData updated:", newData);
      return newData;
    });
    // Effacer l'erreur du champ modifié
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleTagsChange = (value: string) => {
    setTagsInput(value);
    const tags = value.split(",").map(tag => tag.trim()).filter(tag => tag.length > 0);
    handleInputChange("tags", tags);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title?.trim()) {
      newErrors.title = "Le titre est requis";
    } else if (formData.title.length > 200) {
      newErrors.title = "Le titre ne peut pas dépasser 200 caractères";
    }

    if (!formData.description?.trim()) {
      newErrors.description = "La description est requise";
    } else if (formData.description.length < 10) {
      newErrors.description = "La description doit faire au moins 10 caractères";
    } else if (formData.description.length > 2000) {
      newErrors.description = "La description ne peut pas dépasser 2000 caractères";
    }

    if (!formData.type) {
      newErrors.type = "Le type de cours est requis";
    }

    if (!formData.languageTaught?.trim()) {
      newErrors.languageTaught = "La langue enseignée est requise";
    }

    if (!formData.level) {
      newErrors.level = "Le niveau est requis";
    }

    if (formData.shortDescription && formData.shortDescription.length > 500) {
      newErrors.shortDescription = "La description courte ne peut pas dépasser 500 caractères";
    }

    if (formData.tags && formData.tags.length > 10) {
      newErrors.tags = "Maximum 10 tags autorisés";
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
      await onSubmit(formData as CreateCourseInput);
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
      <div className={`fixed right-0 top-0 h-full w-full max-w-2xl bg-white dark:bg-black border-l border-gray-200 dark:border-gray-800 z-50 transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
          <div>
            <h2 className="text-2xl font-ai-title font-bold text-black dark:text-white">
              {mode === "create" ? t("studio.createCourse") : t("studio.editCourse")}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 font-ai-body mt-1">
              {mode === "create" 
                ? "Remplissez les informations pour votre nouveau cours"
                : "Modifiez les informations de votre cours"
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
              <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                Informations générales
              </h3>
              
              <Input
                label="Titre du cours"
                placeholder="Ex: Apprendre le Swahili pour débutants"
                value={formData.title || ""}
                onValueChange={(value) => handleInputChange("title", value)}
                isInvalid={!!errors.title}
                errorMessage={errors.title}
                isRequired
                classNames={{
                  inputWrapper: "border-gray-300 dark:border-gray-600"
                }}
              />

              <Input
                label="Description du cours"
                placeholder="Décrivez votre cours, ses objectifs et ce que les apprenants vont découvrir..."
                value={formData.description || ""}
                onValueChange={(value) => handleInputChange("description", value)}
                isInvalid={!!errors.description}
                errorMessage={errors.description}
                isRequired
                classNames={{
                  inputWrapper: "border-gray-300 dark:border-gray-600 min-h-[120px]",
                  input: "min-h-[100px]"
                }}
              />

              <Input
                label="Description courte (optionnelle)"
                placeholder="Un résumé court qui apparaîtra dans les listes de cours..."
                value={formData.shortDescription || ""}
                onValueChange={(value) => handleInputChange("shortDescription", value)}
                isInvalid={!!errors.shortDescription}
                errorMessage={errors.shortDescription}
                classNames={{
                  inputWrapper: "border-gray-300 dark:border-gray-600 min-h-[80px]",
                  input: "min-h-[60px]"
                }}
              />
            </div>

            {/* Catégorisation */}
            <div className="space-y-4">
              <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                Catégorisation
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Type de cours"
                  selectedKeys={formData.type ? [formData.type] : []}
                  onSelectionChange={(keys) => handleInputChange("type", Array.from(keys)[0])}
                  isInvalid={!!errors.type}
                  errorMessage={errors.type}
                  isRequired
                  classNames={{
                    trigger: "border-gray-300 dark:border-gray-600"
                  }}
                >
                  {COURSE_TYPES.map((type) => (
                    <SelectItem key={type.key}>{type.label}</SelectItem>
                  ))}
                </Select>

                <Select
                  label="Langue enseignée"
                  selectedKeys={formData.languageTaught ? [formData.languageTaught] : []}
                  onSelectionChange={(keys) => handleInputChange("languageTaught", Array.from(keys)[0])}
                  isInvalid={!!errors.languageTaught}
                  errorMessage={errors.languageTaught}
                  isRequired
                  classNames={{
                    trigger: "border-gray-300 dark:border-gray-600"
                  }}
                >
                  {AFRICAN_LANGUAGES.map((language) => (
                    <SelectItem key={language}>{language}</SelectItem>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Région africaine (optionnelle)"
                  selectedKeys={formData.region ? [formData.region] : []}
                  onSelectionChange={(keys) => handleInputChange("region", Array.from(keys)[0])}
                  classNames={{
                    trigger: "border-gray-300 dark:border-gray-600"
                  }}
                >
                  {AFRICAN_REGIONS.map((region) => (
                    <SelectItem key={region}>{region}</SelectItem>
                  ))}
                </Select>

                <Select
                  label="Niveau"
                  selectedKeys={formData.level ? [formData.level] : []}
                  onSelectionChange={(keys) => handleInputChange("level", Array.from(keys)[0])}
                  isInvalid={!!errors.level}
                  errorMessage={errors.level}
                  isRequired
                  classNames={{
                    trigger: "border-gray-300 dark:border-gray-600"
                  }}
                >
                  {DIFFICULTY_LEVELS.map((level) => (
                    <SelectItem key={level.key}>{level.label}</SelectItem>
                  ))}
                </Select>
              </div>

              <Input
                label="Tags (séparés par des virgules)"
                placeholder="culture, tradition, débutant, interactif..."
                value={tagsInput}
                onValueChange={handleTagsChange}
                isInvalid={!!errors.tags}
                errorMessage={errors.tags}
                description="Maximum 10 tags pour aider les utilisateurs à trouver votre cours"
                classNames={{
                  inputWrapper: "border-gray-300 dark:border-gray-600"
                }}
              />
            </div>

            {/* Images du cours */}
            <div className="space-y-4">
              <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                Images du cours
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ImageUpload
                  label="Image de couverture"
                  value={formData.coverImage || ""}
                  onChange={(url) => handleInputChange("coverImage", url)}
                  aspectRatio="video"
                  className="w-full"
                />
                
                <ImageUpload
                  label="Miniature"
                  value={formData.thumbnail || ""}
                  onChange={(url) => handleInputChange("thumbnail", url)}
                  aspectRatio="square"
                  className="w-full"
                />
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                L'image de couverture sera affichée en grand dans les détails du cours, 
                tandis que la miniature apparaîtra dans les listes et catalogues.
              </p>
            </div>

            {/* Paramètres de visibilité */}
            <div className="space-y-4">
              <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                Paramètres de visibilité
              </h3>

              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                <div>
                  <h4 className="font-ai-title font-medium text-black dark:text-white">
                    Cours gratuit
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                    Accessible gratuitement à tous les utilisateurs
                  </p>
                </div>
                <Switch
                  isSelected={formData.isFree}
                  onValueChange={(value) => handleInputChange("isFree", value)}
                  classNames={{
                    wrapper: "group-data-[selected=true]:bg-ai"
                  }}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                <div>
                  <h4 className="font-ai-title font-medium text-black dark:text-white">
                    Cours public
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                    Visible dans le catalogue après publication
                  </p>
                </div>
                <Switch
                  isSelected={formData.isPublic}
                  onValueChange={(value) => handleInputChange("isPublic", value)}
                  classNames={{
                    wrapper: "group-data-[selected=true]:bg-ai"
                  }}
                />
              </div>
            </div>

            {/* Message d'erreur général */}
            {errors.general && (
              <Card className="border border-red-200 bg-red-50 dark:bg-red-950/20">
                <CardBody className="p-4">
                  <div className="flex items-center space-x-2 text-red-600">
                    <Icons.warning className="w-5 h-5 flex-shrink-0" />
                    <span className="font-ai-body">{errors.general}</span>
                  </div>
                </CardBody>
              </Card>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200 dark:border-gray-800">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Annuler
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
                  : mode === "create" ? "Créer le cours" : "Sauvegarder"
                }
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}