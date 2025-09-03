"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input, Textarea } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Switch } from "@heroui/switch";
import { Tabs, Tab } from "@heroui/tabs";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { ImageUpload } from "@/shared/components/ui/image-upload";
import { RichEditor } from "@/components/studio/rich-editor";
import { useTranslations } from "next-intl";
import { CreateCourseInput } from "@/modules/studio/studio.service";
import { ChevronLeft, ChevronRight, Eye, Edit, FileText, Image as ImageIcon, Save } from "lucide-react";

// Import dynamique pour éviter les erreurs SSR
import dynamic from "next/dynamic";

// Markdown renderer avec import dynamique
const ReactMarkdown = dynamic(() => import('react-markdown'), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 h-32 rounded"></div>
});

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

interface DrawerStep {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  required?: boolean;
}

const DRAWER_STEPS: DrawerStep[] = [
  {
    id: "basic",
    title: "Informations de base",
    icon: <FileText size={20} />,
    description: "Titre, description et catégorisation",
    required: true
  },
  {
    id: "content",
    title: "Contenu détaillé",
    icon: <Edit size={20} />,
    description: "Description riche avec Markdown",
    required: false
  },
  {
    id: "media",
    title: "Images et médias",
    icon: <ImageIcon size={20} />,
    description: "Images de couverture et miniatures",
    required: false
  },
  {
    id: "settings",
    title: "Paramètres",
    icon: <Icons.settings className="w-5 h-5" />,
    description: "Visibilité et tarification",
    required: false
  }
];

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
  const [currentStep, setCurrentStep] = useState(0);
  const [markdownContent, setMarkdownContent] = useState("");
  const [contentMode, setContentMode] = useState<"write" | "preview">("write");
  const drawerRef = useRef<HTMLDivElement>(null);
  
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
      setMarkdownContent(initialData?.description || "");
      setCurrentStep(0);
      setContentMode("write");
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
      // Add markdown content to description if available
      const submitData = {
        ...formData,
        description: markdownContent || formData.description || "",
      } as CreateCourseInput;
      
      await onSubmit(submitData);
      onClose();
    } catch (error: any) {
      console.error("Erreur:", error);
      setErrors({ general: error.message || "Erreur lors de l'opération" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < DRAWER_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (stepIndex: number) => {
    setCurrentStep(stepIndex);
  };

  const canProceed = () => {
    const step = DRAWER_STEPS[currentStep];
    if (!step.required) return true;
    
    switch (step.id) {
      case "basic":
        return formData.title && formData.description && formData.type && formData.languageTaught && formData.level;
      default:
        return true;
    }
  };

  const renderStepContent = () => {
    const step = DRAWER_STEPS[currentStep];
    
    switch (step.id) {
      case "basic":
        return renderBasicInfo();
      case "content":
        return renderContentEditor();
      case "media":
        return renderMediaUpload();
      case "settings":
        return renderSettings();
      default:
        return null;
    }
  };

  const renderBasicInfo = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <Input
          label="Titre du cours"
          placeholder="Ex: Apprendre le Swahili pour débutants"
          value={formData.title || ""}
          onValueChange={(value) => handleInputChange("title", value)}
          isInvalid={!!errors.title}
          errorMessage={errors.title}
          isRequired
          size="lg"
          classNames={{
            inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
          }}
        />

        <Textarea
          label="Description du cours"
          placeholder="Décrivez votre cours, ses objectifs et ce que les apprenants vont découvrir..."
          value={formData.description || ""}
          onValueChange={(value) => handleInputChange("description", value)}
          isInvalid={!!errors.description}
          errorMessage={errors.description}
          isRequired
          minRows={4}
          classNames={{
            inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
          }}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Type de cours"
            selectedKeys={formData.type ? [formData.type] : []}
            onSelectionChange={(keys) => handleInputChange("type", Array.from(keys)[0])}
            isInvalid={!!errors.type}
            errorMessage={errors.type}
            isRequired
            size="lg"
            classNames={{
              trigger: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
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
            size="lg"
            classNames={{
              trigger: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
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
            size="lg"
            classNames={{
              trigger: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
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
            size="lg"
            classNames={{
              trigger: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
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
          size="lg"
          classNames={{
            inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
          }}
        />
      </div>
    </div>
  );

  const renderContentEditor = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
          Description détaillée avec Markdown
        </h3>
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant={contentMode === "write" ? "primary" : "ghost"}
            onClick={() => setContentMode("write")}
            startContent={<Edit size={16} />}
          >
            Écrire
          </Button>
          <Button
            size="sm"
            variant={contentMode === "preview" ? "primary" : "ghost"}
            onClick={() => setContentMode("preview")}
            startContent={<Eye size={16} />}
          >
            Aperçu
          </Button>
        </div>
      </div>

      {contentMode === "write" ? (
        <div className="space-y-4">
          <RichEditor
            content={markdownContent}
            onChange={setMarkdownContent}
            placeholder="Use the rich editor or write in Markdown to create a detailed description of your course..."
            className="min-h-[400px]"
          />
          
          <Textarea
            label="Markdown brut (optionnel)"
            placeholder="Ou écrivez directement en Markdown ici..."
            value={markdownContent}
            onValueChange={setMarkdownContent}
            minRows={8}
            classNames={{
              inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] font-mono text-sm"
            }}
          />
        </div>
      ) : (
        <div className="border border-gray-200 dark:border-[#27272A] rounded-lg p-6 bg-white dark:bg-[#0E0E13] min-h-[400px]">
          {markdownContent ? (
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <ReactMarkdown>
                {markdownContent}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="text-gray-500 dark:text-[#71717A] italic text-center py-16">
              Aucun contenu à prévisualiser. Commencez à écrire dans l'onglet "Écrire".
            </div>
          )}
        </div>
      )}
      
      <Input
        label="Description courte (optionnelle)"
        placeholder="Un résumé court qui apparaîtra in thes listes de cours..."
        value={formData.shortDescription || ""}
        onValueChange={(value) => handleInputChange("shortDescription", value)}
        isInvalid={!!errors.shortDescription}
        errorMessage={errors.shortDescription}
        size="lg"
        classNames={{
          inputWrapper: "border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
        }}
      />
    </div>
  );

  const renderMediaUpload = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-light tracking-tight text-black dark:text-white">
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
      
      <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
        L'image de couverture sera affichée en grand in thes détails du cours, 
        tandis que la miniature apparaîtra in thes listes et catalogues.
      </p>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-light tracking-tight text-black dark:text-white">
        Paramètres de visibilité
      </h3>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#18181B]/50 rounded-lg">
          <div>
            <h4 className="font-medium text-black dark:text-white">
              Cours gratuit
            </h4>
            <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
              Accessible gratuitement à tous les utilisateurs
            </p>
          </div>
          <Switch
            isSelected={formData.isFree}
            onValueChange={(value) => handleInputChange("isFree", value)}
            classNames={{
              wrapper: "group-data-[selected=true]:bg-gray-600 dark:group-data-[selected=true]:bg-gray-400"
            }}
          />
        </div>

        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#18181B]/50 rounded-lg">
          <div>
            <h4 className="font-medium text-black dark:text-white">
              Cours public
            </h4>
            <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
              Visible in the catalogue après publication
            </p>
          </div>
          <Switch
            isSelected={formData.isPublic}
            onValueChange={(value) => handleInputChange("isPublic", value)}
            classNames={{
              wrapper: "group-data-[selected=true]:bg-gray-600 dark:group-data-[selected=true]:bg-gray-400"
            }}
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Overlay avec blur moderne */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-all duration-300"
          onClick={onClose}
        />
      )}

      {/* Drawer moderne avec animation fluide */}
      <div 
        ref={drawerRef}
        className={`fixed right-0 top-0 h-full w-full max-w-4xl bg-white dark:bg-[#0E0E13] border-l border-gray-200 dark:border-[#27272A] z-50 transform transition-all duration-500 ease-out shadow-2xl ${
          isOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
        }`}
      >
        {/* Header moderne avec navigation par étapes */}
        <div className="border-b border-gray-200 dark:border-[#27272A] bg-gray-50/50 dark:bg-[#18181B]/50">
          <div className="flex items-center justify-between p-6">
            <div>
              <h2 className="text-2xl font-light text-black dark:text-white tracking-tight">
                {mode === "create" ? "Create New Course" : "Edit Course"}
              </h2>
              <p className="text-gray-500 dark:text-[#71717A] font-light mt-1">
                {DRAWER_STEPS[currentStep].description}
              </p>
            </div>
            <Button
              variant="ghost"
              onClick={onClose}
              startContent={<Icons.close className="w-5 h-5" />}
              className="min-w-unit-10 h-10"
            />
          </div>
          
          {/* Indicateur de progress */}
          <div className="px-6 pb-4">
            <div className="flex items-center space-x-4">
              {DRAWER_STEPS.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <button
                    onClick={() => goToStep(index)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                      index === currentStep
                        ? 'bg-gray-100 dark:bg-[#27272A] text-black dark:text-white'
                        : index < currentStep
                        ? 'bg-gray-100 dark:bg-[#27272A] text-black dark:text-white hover:bg-gray-200 dark:hover:bg-[#3F3F46]'
                        : 'bg-gray-100 dark:bg-[#27272A] text-gray-500 dark:text-[#71717A] hover:bg-gray-200 dark:hover:bg-[#3F3F46]'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                      index < currentStep 
                        ? 'bg-gray-600 dark:bg-gray-400 text-white' 
                        : index === currentStep
                        ? 'bg-gray-600 dark:bg-gray-400 text-white'
                        : 'bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#71717A]'
                    }`}>
                      {index < currentStep ? '✓' : index + 1}
                    </div>
                    <div className="hidden sm:block">
                      <div className="text-sm font-medium">{step.title}</div>
                      {step.required && (
                        <div className="text-xs text-gray-500 dark:text-[#71717A]">Requis</div>
                      )}
                    </div>
                  </button>
                  {index < DRAWER_STEPS.length - 1 && (
                    <ChevronRight className="w-4 h-4 text-gray-400 mx-2" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contenu principal avec scroll */}
        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Contenu de l'étape courante */}
            <div className="min-h-[500px]">
              {renderStepContent()}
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
          </form>
        </div>

        {/* Footer avec navigation */}
        <div className="border-t border-gray-200 dark:border-[#27272A] bg-gray-50/50 dark:bg-[#18181B]/50 p-6">
          <div className="flex items-center justify-between">
            <div className="flex space-x-2">
              <Button
                variant="ghost"
                onClick={prevStep}
                disabled={currentStep === 0}
                startContent={<ChevronLeft className="w-4 h-4" />}
              >
                Précédent
              </Button>
            </div>
            
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              
              {currentStep === DRAWER_STEPS.length - 1 ? (
                <Button
                  variant="primary"
                  type="submit"
                  isLoading={isSubmitting}
                  startContent={!isSubmitting ? (
                    mode === "create" ? <Icons.plus className="w-4 h-4" /> : <Save size={16} />
                  ) : undefined}
                >
                  {isSubmitting 
                    ? mode === "create" ? "Création..." : "Sauvegarde..."
                    : mode === "create" ? "Create le cours" : "Save"
                  }
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={nextStep}
                  disabled={!canProceed()}
                  endContent={<ChevronRight className="w-4 h-4" />}
                >
                  Suivant
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}