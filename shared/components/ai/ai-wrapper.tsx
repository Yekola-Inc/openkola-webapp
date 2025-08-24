"use client";

import React from "react";
import { OpenKolaAIProvider } from "@/contexts/openkola-ai-context";
import { OpenKolaAIDrawer } from "./openkola-ai-drawer";
import { OpenKolaAIFab } from "./openkola-ai-fab";

interface AIWrapperProps {
  children: React.ReactNode;
}

export function AIWrapper({ children }: AIWrapperProps) {
  return (
    <OpenKolaAIProvider>
      {children}
      <OpenKolaAIFab />
      <OpenKolaAIDrawer />
    </OpenKolaAIProvider>
  );
}