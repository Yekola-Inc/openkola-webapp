import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";

// Configuration des locales supportées
export const locales = ["en", "fr"] as const;
export const defaultLocale = "en" as const;

export type Locale = (typeof locales)[number];

// Configuration next-intl
export default getRequestConfig(async ({ locale }) => {
  // Vérifier que la locale est supportée
  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  return {
    messages: (await import(`./messages/${locale}.json`)).default,
    timeZone: "Europe/Paris",
    now: new Date(),
  };
});

// Configuration des locales pour Next.js
export const localeConfig = {
  locales,
  defaultLocale,
  localeDetection: false, // Désactiver la détection automatique
};
