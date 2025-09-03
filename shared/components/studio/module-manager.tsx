"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { useModuleLessonDrawer } from "@/contexts/module-lesson-drawer-context";

// ========================================
// TYPES
// ========================================

interface Module {
  id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  title: string;
  description?: string;
  type: "TEXT" | "VIDEO" | "AUDIO" | "QUIZ" | "INTERACTIVE";
  duration?: number;
  order: number;
  isPreview?: boolean;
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
  const { openModuleDrawer, openLessonDrawer } = useModuleLessonDrawer();

  const handleAddModule = () => {
    openModuleDrawer("create", courseId, { order: modules.length });
  };

  const handleAddLesson = (moduleId: string) => {
    const module = modules.find(m => m.id === moduleId);
    openLessonDrawer("create", moduleId, courseId, { order: module?.lessons.length || 0 });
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
        <h3 className="text-lg font-light text-black dark:text-white tracking-tight">
          Contenu du cours ({modules.length} modules)
        </h3>
        {isEditable && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddModule}
            startContent={<Icons.plus className="w-4 h-4" />}
          >
            Add Module
          </Button>
        )}
      </div>


      {/* Liste des modules */}
      {modules.length === 0 ? (
        <Card className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]">
          <CardBody className="p-8 text-center">
            <Icons.bookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-light text-black dark:text-white mb-2 tracking-tight">
              Aucun module pour le moment
            </h4>
            <p className="text-gray-500 dark:text-[#71717A] font-light mb-4">
              Start by creating a first module to structure your course.
            </p>
            {isEditable && (
              <Button
                variant="primary"
                onClick={handleAddModule}
                startContent={<Icons.plus className="w-4 h-4" />}
              >
                Create First Module
              </Button>
            )}
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {modules.map((module, moduleIndex) => (
            <Card
              key={module.id}
              className="border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
            >
              {/* En-tête du module */}
              <CardHeader
                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-[#18181B]/50 transition-colors"
                onClick={() => setExpandedModule(
                  expandedModule === module.id ? null : module.id
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-[#27272A] rounded-lg flex items-center justify-center">
                      <span className="text-sm font-light tracking-tight text-black dark:text-white">
                        {moduleIndex + 1}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-light text-black dark:text-white tracking-tight">
                        {module.title}
                      </h4>
                      {module.description && (
                        <p className="text-sm text-gray-500 dark:text-[#71717A] font-light">
                          {module.description}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500 dark:text-[#71717A] font-light">
                      {module.lessons.length} lesson{module.lessons.length !== 1 ? "s" : ""}
                    </span>
                    <Icons.chevronDown className={`w-5 h-5 text-gray-400 transition-transform ${
                      expandedModule === module.id ? "rotate-180" : ""
                    }`} />
                  </div>
                </div>
              </CardHeader>

              {/* Contenu du module (lessons) */}
              {expandedModule === module.id && (
                <CardBody className="pt-0 border-t border-gray-200 dark:border-[#27272A]">
                  <div className="space-y-3">
                    {/* Liste des lessons */}
                    {module.lessons.map((lesson, lessonIndex) => (
                      <div
                        key={lesson.id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#18181B]/50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-6 h-6 bg-white dark:bg-[#18181B] border border-gray-200 dark:border-[#27272A] rounded flex items-center justify-center">
                            <span className="text-xs font-medium text-gray-600 dark:text-[#71717A]">
                              {lessonIndex + 1}
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            {getContentTypeIcon(lesson.type)}
                            <span className="font-light text-black dark:text-white">
                              {lesson.title}
                            </span>
                          </div>
                          
                          {lesson.isPreview && (
                            <span className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-[#27272A] text-gray-600 dark:text-[#71717A] rounded font-medium">
                              Aperçu
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-[#71717A] font-light">
                          <span>{getContentTypeLabel(lesson.type)}</span>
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

                    {/* Bouton d'ajout de lesson */}
                    {isEditable && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full justify-center"
                        onClick={() => handleAddLesson(module.id)}
                        startContent={<Icons.plus className="w-4 h-4" />}
                      >
                        Add Lesson to Module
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