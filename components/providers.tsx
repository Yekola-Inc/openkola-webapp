"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { ReactNode } from "react";

interface ProvidersProps {
  children: ReactNode;
  themeProps?: {
    attribute?: string;
    defaultTheme?: string;
  };
}

export function Providers({ children, themeProps }: ProvidersProps) {
  return (
    <NextThemesProvider
      attribute={(themeProps?.attribute as "class" | "data-theme") || "class"}
      defaultTheme={themeProps?.defaultTheme || "system"}
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
