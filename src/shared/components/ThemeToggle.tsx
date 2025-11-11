import React from 'react';
import { Moon, Sun, MonitorCog, Contrast } from 'lucide-react';
import { useReminderStore } from '../state/reminderStore';

const modes: Array<{ value: 'system' | 'light' | 'dark' | 'contrast'; icon: React.ReactNode; label: string }> = [
  { value: 'system', icon: <MonitorCog size={16} />, label: 'Auto' },
  { value: 'light', icon: <Sun size={16} />, label: 'Light' },
  { value: 'dark', icon: <Moon size={16} />, label: 'Dark' },
  { value: 'contrast', icon: <Contrast size={16} />, label: 'Hi' },
];

const ThemeToggle = () => {
  const theme = useReminderStore((state) => state.preferences.theme);
  const updatePreferences = useReminderStore((state) => state.updatePreferences);

  return (
    <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white/70 px-1 py-1 text-xs font-medium text-slate-500 shadow-inner">
      {modes.map((mode) => (
        <button
          key={mode.value}
          type="button"
          className={`flex items-center gap-1 rounded-full px-2 py-1 transition ${
            theme === mode.value ? 'bg-primary-500 text-white shadow-soft' : 'hover:bg-slate-100'
          }`}
          onClick={() => updatePreferences({ theme: mode.value })}
        >
          {mode.icon}
          <span>{mode.label}</span>
        </button>
      ))}
    </div>
  );
};

export default ThemeToggle;
