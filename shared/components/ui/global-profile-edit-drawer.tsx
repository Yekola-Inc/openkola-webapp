"use client";

import { useProfileEdit } from "@/contexts/profile-edit-context";
import { ProfileEditDrawer } from "./profile-edit-drawer";

export function GlobalProfileEditDrawer() {
  const { isDrawerOpen, closeDrawer } = useProfileEdit();

  return (
    <ProfileEditDrawer 
      isOpen={isDrawerOpen}
      onClose={closeDrawer}
    />
  );
}