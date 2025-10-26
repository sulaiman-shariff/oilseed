import { useEffect, useState } from 'react';

export type Language = 'en' | 'hi' | 'mr' | 'gu' | 'pa';

export interface Translations {
  common: Record<string, string>;
  farmer: Record<string, string>;
  stakeholder: Record<string, string>;
  advisory: Record<string, string>;
  weather: Record<string, string>;
  market: Record<string, string>;
}

let currentTranslations: Translations | null = null;
let currentLanguage: Language = 'en';

export async function loadTranslations(lang: Language): Promise<Translations> {
  try {
    const response = await fetch(`/translations/${lang}.json`);
    const translations = await response.json();
    currentTranslations = translations;
    currentLanguage = lang;
    return translations;
  } catch (error) {
    console.error(`Failed to load translations for ${lang}`, error);
    // Fallback to English
    if (lang !== 'en') {
      return loadTranslations('en');
    }
    throw error;
  }
}

export function t(key: string): string {
  if (!currentTranslations) {
    return key;
  }

  const parts = key.split('.');
  let value: any = currentTranslations;

  for (const part of parts) {
    value = value?.[part];
    if (value === undefined) {
      return key;
    }
  }

  return typeof value === 'string' ? value : key;
}

export function useTranslation() {
  const [translations, setTranslations] = useState<Translations | null>(currentTranslations);
  const [language, setLanguage] = useState<Language>(currentLanguage);

  useEffect(() => {
    // Load saved language preference
    const savedLang = (typeof window !== 'undefined' ? localStorage.getItem('language') : null) as Language | null;
    const lang = savedLang || 'en';
    
    loadTranslations(lang).then(trans => {
      setTranslations(trans);
      setLanguage(lang);
    });
  }, []);

  const changeLanguage = async (lang: Language) => {
    const trans = await loadTranslations(lang);
    setTranslations(trans);
    setLanguage(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', lang);
    }
  };

  return {
    t,
    language,
    changeLanguage,
    translations
  };
}

export function getLanguageName(lang: Language): string {
  const names: Record<Language, string> = {
    en: 'English',
    hi: 'हिंदी',
    mr: 'मराठी',
    gu: 'ગુજરાતી',
    pa: 'ਪੰਜਾਬੀ'
  };
  return names[lang];
}

