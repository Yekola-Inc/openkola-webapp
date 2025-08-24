import { defaultLocale } from '@/i18n';

// Messages pour les metadata (côté serveur)
const messages = {
  en: {
    auth: {
      layoutTitle: "Authentication - OpenKola",
      layoutDescription: "Sign in or create your OpenKola account to start learning African languages"
    },
    common: {
      siteName: "OpenKola",
      siteDescription: "A culturally rooted learning platform for African languages and cultures",
      languageLearning: "Language Learning"
    },
    layout: {
      title: "OpenKola",
      titleTemplate: "%s - OpenKola",
      description: "A culturally rooted learning platform for African languages and cultures",
      keywords: ["OpenKola", "African languages", "African culture", "Learning", "Education"]
    }
  },
  fr: {
    auth: {
      layoutTitle: "Authentification - OpenKola", 
      layoutDescription: "Connectez-vous ou créez votre compte OpenKola pour commencer votre apprentissage des langues africaines"
    },
    common: {
      siteName: "OpenKola",
      siteDescription: "Une plateforme d'apprentissage culturellement enracinée pour les langues et cultures africaines",
      languageLearning: "Apprentissage des Langues"
    },
    layout: {
      title: "OpenKola",
      titleTemplate: "%s - OpenKola",
      description: "Une plateforme d'apprentissage culturellement enracinée pour les langues et cultures africaines",
      keywords: ["OpenKola", "Langues africaines", "Culture africaine", "Apprentissage", "Éducation"]
    }
  }
} as const;

export function getMetadataTranslation(key: string, locale: string = defaultLocale): string {
  const keys = key.split('.');
  let value: any = messages[locale as keyof typeof messages] || messages[defaultLocale];
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      console.warn(`Metadata translation key not found: ${key} for locale: ${locale}`);
      // Fallback to default locale
      value = messages[defaultLocale];
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k];
        } else {
          return key; // Return key if translation not found
        }
      }
    }
  }
  
  // Ensure we always return a string
  if (typeof value === 'string') {
    return value;
  } else if (Array.isArray(value)) {
    return value.join(', '); // Join arrays with commas for keywords
  } else {
    return key; // Fallback to key if type is unexpected
  }
}

// Specialized function for getting array translations
export function getMetadataTranslationArray(key: string, locale: string = defaultLocale): string[] {
  const keys = key.split('.');
  let value: any = messages[locale as keyof typeof messages] || messages[defaultLocale];
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      console.warn(`Metadata translation key not found: ${key} for locale: ${locale}`);
      // Fallback to default locale
      value = messages[defaultLocale];
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k];
        } else {
          return [key]; // Return key as array if translation not found
        }
      }
    }
  }
  
  // Ensure we return an array
  if (Array.isArray(value)) {
    return value;
  } else if (typeof value === 'string') {
    return [value]; // Wrap strings in array
  } else {
    return [key]; // Fallback to key as array if type is unexpected
  }
}