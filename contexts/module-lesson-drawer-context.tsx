"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { CreateModuleInput, CreateLessonInput } from "@/modules/studio/studio.service";

// ========================================
// TYPES
// ========================================

interface ModuleLessonDrawerContextType {
  // Module drawer
  isModuleDrawerOpen: boolean;
  moduleDrawerMode: "create" | "edit";
  moduleDrawerData: Partial<CreateModuleInput> | null;
  moduleDrawerCourseId: string | null;
  openModuleDrawer: (mode: "create" | "edit", courseId: string, data?: Partial<CreateModuleInput>) => void;
  closeModuleDrawer: () => void;
  
  // Lesson drawer
  isLessonDrawerOpen: boolean;
  lessonDrawerMode: "create" | "edit";
  lessonDrawerData: Partial<CreateLessonInput> | null;
  lessonDrawerModuleId: string | null;
  lessonDrawerCourseId: string | null;
  openLessonDrawer: (mode: "create" | "edit", moduleId: string, courseId: string, data?: Partial<CreateLessonInput>) => void;
  closeLessonDrawer: () => void;
}

// ========================================
// CONTEXTE
// ========================================

const ModuleLessonDrawerContext = createContext<ModuleLessonDrawerContextType | undefined>(undefined);

// ========================================
// PROVIDER
// ========================================

interface ModuleLessonDrawerProviderProps {
  children: ReactNode;
}

export function ModuleLessonDrawerProvider({ children }: ModuleLessonDrawerProviderProps) {
  // Module drawer state
  const [isModuleDrawerOpen, setIsModuleDrawerOpen] = useState(false);
  const [moduleDrawerMode, setModuleDrawerMode] = useState<"create" | "edit">("create");
  const [moduleDrawerData, setModuleDrawerData] = useState<Partial<CreateModuleInput> | null>(null);
  const [moduleDrawerCourseId, setModuleDrawerCourseId] = useState<string | null>(null);

  // Lesson drawer state
  const [isLessonDrawerOpen, setIsLessonDrawerOpen] = useState(false);
  const [lessonDrawerMode, setLessonDrawerMode] = useState<"create" | "edit">("create");
  const [lessonDrawerData, setLessonDrawerData] = useState<Partial<CreateLessonInput> | null>(null);
  const [lessonDrawerModuleId, setLessonDrawerModuleId] = useState<string | null>(null);
  const [lessonDrawerCourseId, setLessonDrawerCourseId] = useState<string | null>(null);

  // Module drawer functions
  const openModuleDrawer = (mode: "create" | "edit", courseId: string, data?: Partial<CreateModuleInput>) => {
    setModuleDrawerMode(mode);
    setModuleDrawerCourseId(courseId);
    setModuleDrawerData(data || null);
    setIsModuleDrawerOpen(true);
  };

  const closeModuleDrawer = () => {
    setIsModuleDrawerOpen(false);
    setModuleDrawerData(null);
    setModuleDrawerCourseId(null);
  };

  // Lesson drawer functions
  const openLessonDrawer = (mode: "create" | "edit", moduleId: string, courseId: string, data?: Partial<CreateLessonInput>) => {
    setLessonDrawerMode(mode);
    setLessonDrawerModuleId(moduleId);
    setLessonDrawerCourseId(courseId);
    setLessonDrawerData(data || null);
    setIsLessonDrawerOpen(true);
  };

  const closeLessonDrawer = () => {
    setIsLessonDrawerOpen(false);
    setLessonDrawerData(null);
    setLessonDrawerModuleId(null);
    setLessonDrawerCourseId(null);
  };

  const value: ModuleLessonDrawerContextType = {
    // Module drawer
    isModuleDrawerOpen,
    moduleDrawerMode,
    moduleDrawerData,
    moduleDrawerCourseId,
    openModuleDrawer,
    closeModuleDrawer,
    
    // Lesson drawer
    isLessonDrawerOpen,
    lessonDrawerMode,
    lessonDrawerData,
    lessonDrawerModuleId,
    lessonDrawerCourseId,
    openLessonDrawer,
    closeLessonDrawer,
  };

  return (
    <ModuleLessonDrawerContext.Provider value={value}>
      {children}
    </ModuleLessonDrawerContext.Provider>
  );
}

// ========================================
// HOOK
// ========================================

export function useModuleLessonDrawer() {
  const context = useContext(ModuleLessonDrawerContext);
  if (context === undefined) {
    throw new Error("useModuleLessonDrawer must be used within a ModuleLessonDrawerProvider");
  }
  return context;
}