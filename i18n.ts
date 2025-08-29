// Supported locales configuration for non-URL strategy
export const locales = ["en", "fr", "es", "pt"] as const;
export const defaultLocale = "en" as const;

export type Locale = (typeof locales)[number];

// Locale configuration for Next.js
export const localeConfig = {
  locales,
  defaultLocale,
  localeDetection: false, // Disable automatic detection
};
