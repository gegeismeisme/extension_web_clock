import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import zh from './locales/zh.json';

const resources = {
  en: { translation: en },
  zh: { translation: zh },
};

export const initI18n = () => {
  if (!i18n.isInitialized) {
    i18n.use(initReactI18next).init({
      resources,
      lng: navigator.language.startsWith('zh') ? 'zh' : 'en',
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
    });
  }
  return i18n;
};

export default i18n;
