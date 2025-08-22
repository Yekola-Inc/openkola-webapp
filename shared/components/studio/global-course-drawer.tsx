"use client";

import { CourseDrawer } from "./course-drawer";
import { useCourseDrawer } from "@/contexts/course-drawer-context";

export function GlobalCourseDrawer() {
  const { isOpen, mode, courseData, closeDrawer, handleSubmit } = useCourseDrawer();

  return (
    <CourseDrawer
      isOpen={isOpen}
      onClose={closeDrawer}
      onSubmit={handleSubmit}
      initialData={courseData}
      mode={mode}
    />
  );
}