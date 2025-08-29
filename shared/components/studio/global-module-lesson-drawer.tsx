"use client";

import { ModuleDrawer } from "./module-drawer";
import { LessonDrawer } from "./lesson-drawer";
import { useModuleLessonDrawer } from "@/contexts/module-lesson-drawer-context";
import { CreateModuleInput, CreateLessonInput } from "@/modules/studio/studio.service";

export function GlobalModuleLessonDrawer() {
  const {
    // Module drawer
    isModuleDrawerOpen,
    moduleDrawerMode,
    moduleDrawerData,
    moduleDrawerCourseId,
    closeModuleDrawer,
    
    // Lesson drawer
    isLessonDrawerOpen,
    lessonDrawerMode,
    lessonDrawerData,
    lessonDrawerModuleId,
    lessonDrawerCourseId,
    closeLessonDrawer,
  } = useModuleLessonDrawer();

  const handleModuleSubmit = async (data: CreateModuleInput) => {
    try {
      const response = await fetch("/api/v1/studio/modules", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de la création du module");
      }

      const result = await response.json();
      console.log("Module created successfully:", result);
      
      // Recharger la page ou déclencher un refresh
      window.location.reload();
    } catch (error: any) {
      console.error("Module creation error:", error);
      throw error;
    }
  };

  const handleLessonSubmit = async (data: CreateLessonInput) => {
    try {
      const response = await fetch("/api/v1/studio/lessons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de la création de la lesson");
      }

      const result = await response.json();
      console.log("Lesson created successfully:", result);
      
      // Recharger la page ou déclencher un refresh
      window.location.reload();
    } catch (error: any) {
      console.error("Lesson creation error:", error);
      throw error;
    }
  };

  return (
    <>
      {/* Module Drawer */}
      {moduleDrawerCourseId && (
        <ModuleDrawer
          isOpen={isModuleDrawerOpen}
          onClose={closeModuleDrawer}
          onSubmit={handleModuleSubmit}
          initialData={moduleDrawerData || undefined}
          mode={moduleDrawerMode}
          courseId={moduleDrawerCourseId}
        />
      )}

      {/* Lesson Drawer */}
      {lessonDrawerModuleId && (
        <LessonDrawer
          isOpen={isLessonDrawerOpen}
          onClose={closeLessonDrawer}
          onSubmit={handleLessonSubmit}
          initialData={lessonDrawerData || undefined}
          mode={lessonDrawerMode}
          moduleId={lessonDrawerModuleId}
          courseId={lessonDrawerCourseId || undefined}
        />
      )}
    </>
  );
}