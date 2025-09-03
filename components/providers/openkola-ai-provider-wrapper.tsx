"use client";

import { ReactNode } from 'react';
import { OpenKolaAIProvider } from '@/contexts/openkola-ai-context';
import { useAuth } from '@/contexts/auth-context';

interface OpenKolaAIProviderWrapperProps {
  children: ReactNode;
}

export function OpenKolaAIProviderWrapper({ children }: OpenKolaAIProviderWrapperProps) {
  const { user } = useAuth();

  if (!user) {
    // If no user is logged in, just render children without AI provider
    return <>{children}</>;
  }

  return (
    <OpenKolaAIProvider userId={user.id} autoConnect={false}>
      {children}
    </OpenKolaAIProvider>
  );
}