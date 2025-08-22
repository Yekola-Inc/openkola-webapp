"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface ProfileEditContextType {
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const ProfileEditContext = createContext<ProfileEditContextType | undefined>(undefined);

export function ProfileEditProvider({ children }: { children: ReactNode }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);

  return (
    <ProfileEditContext.Provider value={{
      isDrawerOpen,
      openDrawer,
      closeDrawer
    }}>
      {children}
    </ProfileEditContext.Provider>
  );
}

export function useProfileEdit() {
  const context = useContext(ProfileEditContext);
  if (context === undefined) {
    throw new Error("useProfileEdit must be used within a ProfileEditProvider");
  }
  return context;
}