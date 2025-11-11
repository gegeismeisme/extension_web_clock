import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useReminderStore } from '../state/reminderStore';

const languageOptions = [
  { value: 'system', label: 'System / 系统' },
  { value: 'en', label: 'English' },
  { value: 'zh', label: '中文' },
];

const LanguageSwitcher = () => {
  const { t } = useTranslation();
  const language = useReminderStore((state) => state.preferences.language);
  const updatePreferences = useReminderStore((state) => state.updatePreferences);

  return (
    <label className="flex items-center gap-2 text-sm font-medium text-slate-500">
      <Globe size={16} />
      <span>{t('common.language')}</span>
      <select
        value={language}
        onChange={(event) => updatePreferences({ language: event.target.value as 'system' | 'en' | 'zh' })}
        className="rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-sm"
      >
        {languageOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
};

export default LanguageSwitcher;
