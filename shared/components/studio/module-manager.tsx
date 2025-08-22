"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";

// ========================================
// TYPES
// ========================================

interface Module {
  id: string;
  title: string;
  description?: string;
  orderIndex: number;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  title: string;
  description?: string;
  contentType: "TEXT" | "VIDEO" | "AUDIO" | "QUIZ" | "INTERACTIVE";
  duration?: number;
  orderIndex: number;
  isPreview: boolean;
}

interface ModuleManagerProps {
  courseId: string;
  modules: Module[];
  onModulesChange: (modules: Module[]) => void;
  isEditable?: boolean;
}

// ========================================
// CONSTANTES
// ========================================

const CONTENT_TYPES = [
  { key: "TEXT", label: "Texte et images", icon: "fileText" },
  { key: "VIDEO", label: "Vidéo", icon: "video" },
  { key: "AUDIO", label: "Audio", icon: "music" },
  { key: "QUIZ", label: "Quiz", icon: "checkCircle" },
  { key: "INTERACTIVE", label: "Interactif", icon: "play" },
];

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function ModuleManager({ 
  courseId, 
  modules, 
  onModulesChange, 
  isEditable = true 
}: ModuleManagerProps) {
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [isAddingModule, setIsAddingModule] = useState(false);
  const [isAddingLesson, setIsAddingLesson] = useState<string | null>(null);
  const [newModule, setNewModule] = useState({ title: "", description: "" });
  const [newLesson, setNewLesson] = useState({
    title: "",
    description: "",
    contentType: "TEXT" as const,
    duration: 0,
    isPreview: false,
  });

  const handleAddModule = async () => {
    if (!newModule.title.trim()) return;

    try {
      const response = await fetch("/api/studio/modules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          title: newModule.title,
          description: newModule.description,
          orderIndex: modules.length,
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la création du module");
      }

      const module = await response.json();
      onModulesChange([...modules, module]);
      setNewModule({ title: "", description: "" });
      setIsAddingModule(false);
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const handleAddLesson = async (moduleId: string) => {
    if (!newLesson.title.trim()) return;

    try {
      const response = await fetch("/api/studio/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleId,
          title: newLesson.title,
          description: newLesson.description,
          contentType: newLesson.contentType,
          duration: newLesson.duration || undefined,
          isPreview: newLesson.isPreview,
          orderIndex: modules.find(m => m.id === moduleId)?.lessons.length || 0,
          content: "# " + newLesson.title + "\n\nContenu à définir...",
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la création de la leçon");
      }

      const lesson = await response.json();
      
      // Mettre à jour les modules avec la nouvelle leçon
      const updatedModules = modules.map(module => {
        if (module.id === moduleId) {
          return { ...module, lessons: [...module.lessons, lesson] };
        }
        return module;
      });
      
      onModulesChange(updatedModules);
      setNewLesson({
        title: "",
        description: "",
        contentType: "TEXT",
        duration: 0,
        isPreview: false,
      });
      setIsAddingLesson(null);
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const getContentTypeIcon = (type: string) => {
    const contentType = CONTENT_TYPES.find(ct => ct.key === type);
    const iconName = contentType?.icon || "fileText";
    const IconComponent = Icons[iconName as keyof typeof Icons];
    return IconComponent ? <IconComponent className="w-4 h-4" /> : <Icons.fileText className="w-4 h-4" />;
  };

  const getContentTypeLabel = (type: string) => {
    return CONTENT_TYPES.find(ct => ct.key === type)?.label || type;
  };

  const formatDuration = (duration?: number) => {
    if (!duration) return "";
    if (duration < 60) return `${duration}min`;
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return minutes > 0 ? `${hours}h${minutes}min` : `${hours}h`;
  };

  return (
    <div className="space-y-4">
      {/* Titre de section */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
          Contenu du cours ({modules.length} modules)
        </h3>
        {isEditable && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAddingModule(true)}
            startContent={<Icons.plus className="w-4 h-4" />}
          >
            Ajouter un module
          </Button>
        )}
      </div>

      {/* Formulaire d'ajout de module */}
      {isAddingModule && (
        <Card className="border border-ai/20 bg-ai/5">
          <CardHeader className="pb-3">
            <h4 className="font-ai-title font-medium text-black dark:text-white">
              Nouveau module
            </h4>
          </CardHeader>
          <CardBody className="pt-0 space-y-4">
            <Input
              label="Titre du module"
              placeholder="Ex: Introduction aux salutations"
              value={newModule.title}
              onValueChange={(value) => setNewModule(prev => ({ ...prev, title: value }))}
              autoFocus
              classNames={{
                inputWrapper: "border-gray-300 dark:border-gray-600"
              }}
            />
            
            <Input
              label="Description (optionnelle)"
              placeholder="Décrivez brièvement le contenu de ce module..."
              value={newModule.description}
              onValueChange={(value) => setNewModule(prev => ({ ...prev, description: value }))}
              classNames={{
                inputWrapper: "border-gray-300 dark:border-gray-600 min-h-[80px]",
                input: "min-h-[60px]"
              }}
            />

            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsAddingModule(false);
                  setNewModule({ title: "", description: "" });
                }}
              >
                Annuler
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleAddModule}
                disabled={!newModule.title.trim()}
                startContent={<Icons.plus className="w-4 h-4" />}
              >
                Créer le module
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Liste des modules */}
      {modules.length === 0 ? (
        <Card className="border border-gray-200 dark:border-gray-800">
          <CardBody className="p-8 text-center">
            <Icons.bookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-ai-title font-semibold text-black dark:text-white mb-2">
              Aucun module pour le moment
            </h4>
            <p className="text-gray-600 dark:text-gray-400 font-ai-body mb-4">
              Commencez par créer un premier module pour structurer votre cours.
            </p>
            {isEditable && (
              <Button
                variant="primary"
                onClick={() => setIsAddingModule(true)}
                startContent={<Icons.plus className="w-4 h-4" />}
              >
                Créer le premier module
              </Button>
            )}
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {modules.map((module, moduleIndex) => (
            <Card
              key={module.id}
              className="border border-gray-200 dark:border-gray-800"
            >
              {/* En-tête du module */}
              <CardHeader
                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors"
                onClick={() => setExpandedModule(
                  expandedModule === module.id ? null : module.id
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-ai/10 rounded-lg flex items-center justify-center">
                      <span className="text-sm font-ai-title font-bold text-ai">
                        {moduleIndex + 1}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-ai-title font-semibold text-black dark:text-white">
                        {module.title}
                      </h4>
                      {module.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                          {module.description}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500 dark:text-gray-500 font-ai-body">
                      {module.lessons.length} leçon{module.lessons.length !== 1 ? "s" : ""}
                    </span>
                    <Icons.chevronDown className={`w-5 h-5 text-gray-400 transition-transform ${
                      expandedModule === module.id ? "rotate-180" : ""
                    }`} />
                  </div>
                </div>
              </CardHeader>

              {/* Contenu du module (leçons) */}
              {expandedModule === module.id && (
                <CardBody className="pt-0 border-t border-gray-200 dark:border-gray-800">
                  <div className="space-y-3">
                    {/* Liste des leçons */}
                    {module.lessons.map((lesson, lessonIndex) => (
                      <div
                        key={lesson.id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-6 h-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded flex items-center justify-center">
                            <span className="text-xs font-ai-title text-gray-600 dark:text-gray-400">
                              {lessonIndex + 1}
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            {getContentTypeIcon(lesson.contentType)}
                            <span className="font-ai-body text-black dark:text-white">
                              {lesson.title}
                            </span>
                          </div>
                          
                          {lesson.isPreview && (
                            <span className="px-2 py-0.5 text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-600 rounded font-ai-body">
                              Aperçu
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-500 font-ai-body">
                          <span>{getContentTypeLabel(lesson.contentType)}</span>
                          {lesson.duration && (
                            <>
                              <span>•</span>
                              <span>{formatDuration(lesson.duration)}</span>
                            </>
                          )}
                          {isEditable && (
                            <>
                              <span>•</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                startContent={<Icons.edit className="w-3 h-3" />}
                              >
                                Éditer
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Formulaire d'ajout de leçon */}
                    {isAddingLesson === module.id ? (
                      <Card className="border border-ai/20 bg-ai/5">
                        <CardBody className="space-y-4">
                          <Input
                            label="Titre de la leçon"
                            placeholder="Ex: Les salutations de base"
                            value={newLesson.title}
                            onValueChange={(value) => setNewLesson(prev => ({ ...prev, title: value }))}
                            autoFocus
                            size="sm"
                            classNames={{
                              inputWrapper: "border-gray-300 dark:border-gray-600"
                            }}
                          />

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <Select
                              label="Type de contenu"
                              selectedKeys={[newLesson.contentType]}
                              onSelectionChange={(keys) => setNewLesson(prev => ({ 
                                ...prev, 
                                contentType: Array.from(keys)[0] as any 
                              }))}
                              size="sm"
                              classNames={{
                                trigger: "border-gray-300 dark:border-gray-600"
                              }}
                            >
                              {CONTENT_TYPES.map((type) => (
                                <SelectItem key={type.key}>{type.label}</SelectItem>
                              ))}
                            </Select>

                            <Input
                              label="Durée (minutes)"
                              type="number"
                              min="0"
                              placeholder="15"
                              value={newLesson.duration?.toString() || ""}
                              onValueChange={(value) => setNewLesson(prev => ({ 
                                ...prev, 
                                duration: value ? parseInt(value) : 0 
                              }))}
                              size="sm"
                              classNames={{
                                inputWrapper: "border-gray-300 dark:border-gray-600"
                              }}
                            />
                          </div>

                          <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                id="isPreview"
                                checked={newLesson.isPreview}
                                onChange={(e) => setNewLesson(prev => ({ 
                                  ...prev, 
                                  isPreview: e.target.checked 
                                }))}
                                className="w-4 h-4 text-ai border-gray-300 rounded focus:ring-ai"
                              />
                              <label 
                                htmlFor="isPreview" 
                                className="text-sm font-ai-body text-gray-700 dark:text-gray-300"
                              >
                                Leçon d'aperçu gratuite
                              </label>
                            </div>

                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setIsAddingLesson(null);
                                  setNewLesson({
                                    title: "",
                                    description: "",
                                    contentType: "TEXT",
                                    duration: 0,
                                    isPreview: false,
                                  });
                                }}
                              >
                                Annuler
                              </Button>
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => handleAddLesson(module.id)}
                                disabled={!newLesson.title.trim()}
                                startContent={<Icons.plus className="w-4 h-4" />}
                              >
                                Ajouter
                              </Button>
                            </div>
                          </div>
                        </CardBody>
                      </Card>
                    ) : isEditable && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full justify-center"
                        onClick={() => setIsAddingLesson(module.id)}
                        startContent={<Icons.plus className="w-4 h-4" />}
                      >
                        Ajouter une leçon à ce module
                      </Button>
                    )}
                  </div>
                </CardBody>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}