"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CreateCourseInput } from "@/modules/studio/studio.service";

// ========================================
// TYPES
// ========================================

interface CourseDrawerContextType {
  isOpen: boolean;
  mode: "create" | "edit";
  courseData?: Partial<CreateCourseInput>;
  courseId?: string;
  openDrawer: (mode: "create" | "edit", data?: Partial<CreateCourseInput>, id?: string) => void;
  closeDrawer: () => void;
  handleSubmit: (data: CreateCourseInput) => Promise<void>;
}

// ========================================
// CONTEXTE
// ========================================

const CourseDrawerContext = createContext<CourseDrawerContextType | undefined>(undefined);

export function useCourseDrawer() {
  const context = useContext(CourseDrawerContext);
  if (!context) {
    throw new Error("useCourseDrawer must be used within CourseDrawerProvider");
  }
  return context;
}

// ========================================
// PROVIDER
// ========================================

export function CourseDrawerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [courseData, setCourseData] = useState<Partial<CreateCourseInput>>();
  const [courseId, setCourseId] = useState<string>();
  const router = useRouter();

  const openDrawer = (
    newMode: "create" | "edit", 
    data?: Partial<CreateCourseInput>,
    id?: string
  ) => {
    setMode(newMode);
    setCourseData(data);
    setCourseId(id);
    setIsOpen(true);
  };

  const closeDrawer = () => {
    setIsOpen(false);
    // Reset after closing for animation
    setTimeout(() => {
      setCourseData(undefined);
      setCourseId(undefined);
    }, 300);
  };

  const handleSubmit = async (data: CreateCourseInput) => {
    try {
      if (mode === "create") {
        // Create a new course
        const response = await fetch("/api/v1/studio/courses", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Erreur lors de la création du cours");
        }

        const course = await response.json();
        
        // Redirect to course editor
        router.push(`/studio/courses/${course.id}`);
        closeDrawer();
      } else if (mode === "edit" && courseId) {
        // Update existing course
        const response = await fetch(`/api/v1/studio/courses/${courseId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ ...data, id: courseId }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Erreur lors de la mise à jour du cours");
        }

        // Refresh the page
        router.refresh();
        closeDrawer();
      }
    } catch (error) {
      // Error is handled in the drawer component
      throw error;
    }
  };

  return (
    <CourseDrawerContext.Provider
      value={{
        isOpen,
        mode,
        courseData,
        courseId,
        openDrawer,
        closeDrawer,
        handleSubmit,
      }}
    >
      {children}
    </CourseDrawerContext.Provider>
  );
}