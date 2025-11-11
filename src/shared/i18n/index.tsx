import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import i18n from 'i18next';
import en from './locales/en.json';
import zh from './locales/zh.json';

const resources = {
  en: { translation: en },
  zh: { translation: zh },
};

type I18nContextValue = {
  t: typeof i18n.t;
  i18n: typeof i18n;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export const initI18n = () => {
  if (!i18n.isInitialized) {
    i18n.init({
      resources,
      lng: navigator.language.startsWith('zh') ? 'zh' : 'en',
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
    });
  }
  return i18n;
};

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState(i18n.language);

  useEffect(() => {
    const handleLanguageChanged = (lng: string) => {
      setLanguage(lng);
    };
    i18n.on('languageChanged', handleLanguageChanged);
    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      t: i18n.t.bind(i18n),
      i18n,
    }),
    [language],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useTranslation = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useTranslation must be used within I18nProvider');
  return ctx;
};

export default i18n;
