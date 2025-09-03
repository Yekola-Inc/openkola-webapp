"use client";

import React from "react";
import { OpenKolaAIProvider } from "@/contexts/openkola-ai-context";
import { useAuth } from "@/contexts/auth-context";
import { OpenKolaAIDrawer } from "./openkola-ai-drawer";
import { OpenKolaAIFab } from "./openkola-ai-fab";

interface AIWrapperProps {
  children: React.ReactNode;
}

export function AIWrapper({ children }: AIWrapperProps) {
  const { user } = useAuth();

  if (!user) {
    // If no user is logged in, just render children without AI functionality
    return <>{children}</>;
  }

  return (
    <OpenKolaAIProvider userId={user.id}>
      {children}
      <OpenKolaAIFab />
      <OpenKolaAIDrawer />
    </OpenKolaAIProvider>
  );
}