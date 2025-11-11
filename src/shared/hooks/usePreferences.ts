import { useEffect } from 'react';
import i18n from '../i18n';
import { useReminderStore } from '../state/reminderStore';

const applyTheme = (theme: 'system' | 'light' | 'dark' | 'contrast') => {
  let resolved = theme;
  if (theme === 'system') {
    resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = resolved;
};

export const usePreferences = () => {
  const preferences = useReminderStore((state) => state.preferences);

  useEffect(() => {
    const lang = preferences.language === 'system' ? navigator.language : preferences.language;
    i18n.changeLanguage(lang.startsWith('zh') ? 'zh' : 'en');
  }, [preferences.language]);

  useEffect(() => {
    applyTheme(preferences.theme);
  }, [preferences.theme]);

  return preferences;
};
