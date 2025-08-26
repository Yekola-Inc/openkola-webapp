// Configuration des locales supportées pour la stratégie non-URL
export const locales = ["en", "fr", "es", "pt"] as const;
export const defaultLocale = "en" as const;

export type Locale = (typeof locales)[number];

// Configuration des locales pour Next.js
export const localeConfig = {
  locales,
  defaultLocale,
  localeDetection: false, // Désactiver la détection automatique
};
