'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { locales, defaultLocale, type Locale } from '@/i18n';

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  messages: any;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>(defaultLocale);
  const [messages, setMessages] = useState<any>(null);

  // Charger les messages de la locale actuelle
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const messages = await import(`@/messages/${locale}.json`);
        setMessages(messages.default);
      } catch (error) {
        console.error(`Failed to load messages for locale: ${locale}`, error);
        // Fallback vers la locale par défaut
        const fallbackMessages = await import(`@/messages/${defaultLocale}.json`);
        setMessages(fallbackMessages.default);
        setLocale(defaultLocale);
      }
    };

    loadMessages();
  }, [locale]);

  // Sauvegarder la locale dans localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('openkola-locale', locale);
    }
  }, [locale]);

  // Restaurer la locale depuis localStorage au chargement
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLocale = localStorage.getItem('openkola-locale') as Locale;
      if (savedLocale && locales.includes(savedLocale)) {
        setLocale(savedLocale);
      }
    }
  }, []);

  const value = {
    locale,
    setLocale,
    messages,
  };

  if (!messages) {
    return <div>Loading...</div>; // Ou un spinner
  }

  return (
    <I18nContext.Provider value={value}>
      <NextIntlClientProvider messages={messages} locale={locale}>
        {children}
      </NextIntlClientProvider>
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}

// Hook pour utiliser les traductions
export function useTranslations(namespace?: string) {
  const { messages } = useI18n();
  
  return (key: string, values?: Record<string, any>) => {
    const keys = key.split('.');
    let value: any = messages;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        console.warn(`Translation key not found: ${key}`);
        return key; // Retourner la clé si la traduction n'est pas trouvée
      }
    }
    
    if (typeof value === 'string') {
      // Simple remplacement de variables si nécessaire
      if (values) {
        return Object.entries(values).reduce((str, [key, val]) => {
          return str.replace(new RegExp(`{${key}}`, 'g'), String(val));
        }, value);
      }
      return value;
    }
    
    return key;
  };
}

// Hook pour obtenir la locale actuelle
export function useLocale() {
  const { locale } = useI18n();
  return locale;
}
