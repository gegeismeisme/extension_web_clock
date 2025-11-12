import { useEffect, useMemo, useState } from 'react';
import { Clock3, Settings } from 'lucide-react';
import { useReminderStore } from '../shared/state/reminderStore';
import { useStoreHydration } from '../shared/hooks/useStoreHydration';
import { usePreferences } from '../shared/hooks/usePreferences';
import LanguageSwitcher from '../shared/components/LanguageSwitcher';
import ThemeToggle from '../shared/components/ThemeToggle';
import { calculateUpcomingEvents } from '../shared/utils/scheduler';
import { useTranslation } from '../shared/i18n';
import '../styles/global.css';

const PopupApp = () => {
  const { t } = useTranslation();
  usePreferences();
  const hydrated = useStoreHydration();
  const [label, setLabel] = useState('Next class');
  const [duration, setDuration] = useState(40);
  const [repeat, setRepeat] = useState(false);
  const countdowns = useReminderStore((state) => state.countdowns);
  const sounds = useReminderStore((state) => state.sounds);
  const addCountdown = useReminderStore((state) => state.addCountdown);
  const startCountdown = useReminderStore((state) => state.startCountdown);
  const stopCountdown = useReminderStore((state) => state.stopCountdown);
  const preferences = useReminderStore((state) => state.preferences);
  const stateSlice = useReminderStore((state) => ({
    countdowns: state.countdowns,
    timetable: state.timetable,
    intervals: state.intervals,
    sounds: state.sounds,
    quickTemplates: state.quickTemplates,
    timetableTemplates: state.timetableTemplates,
    preferences: state.preferences,
    hasHydrated: state.hasHydrated,
  }));
  const [soundId, setSoundId] = useState(sounds[0]?.id ?? 'chime');

  useEffect(() => {
    if (!sounds.find((sound) => sound.id === soundId)) {
      setSoundId(sounds[0]?.id ?? 'chime');
    }
  }, [sounds, soundId]);

  const events = useMemo(() => {
    if (!hydrated) return [];
    return calculateUpcomingEvents(stateSlice);
  }, [hydrated, stateSlice]);

  const handleCountdown = () => {
    const selectedSound = soundId ?? sounds[0]?.id ?? 'chime';
    const countdownId = addCountdown({ label, durationMinutes: duration, soundId: selectedSound, repeat });
    startCountdown(countdownId);
  };

  const openSettings = () => {
    chrome.runtime?.openOptionsPage?.();
  };

  return (
    <div className="w-[360px] min-h-[420px] space-y-4 bg-[rgb(var(--wc-bg))] p-4 text-[rgb(var(--wc-foreground))]">
      <header className="flex items-center justify-between rounded-2xl border border-white/10 bg-gradient-to-r from-primary-500 to-primary-600 p-4 text-white shadow-soft">
        <div>
          <p className="text-xs uppercase tracking-wide text-white/80">{t('app.title')}</p>
          <p className="text-lg font-semibold">{t('app.tagline')}</p>
        </div>
        <button
          type="button"
          onClick={openSettings}
          className="rounded-full border border-white/40 p-2 text-white hover:bg-white/20"
          title={t('app.settings') ?? 'settings'}
        >
          <Settings size={18} />
        </button>
      </header>

      <section className="space-y-3 rounded-2xl border border-slate-100 bg-white/80 p-4 shadow-soft dark:bg-slate-900/40">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
          <Clock3 size={16} />
          {t('popup.countdown')}
        </div>
        <label className="flex flex-col gap-1 text-sm text-slate-500">
          {t('popup.label')}
          <input
            className="rounded-xl border border-slate-200 px-3 py-2"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-slate-500">
          {t('popup.duration')}
          <input
            type="number"
            min={1}
            className="rounded-xl border border-slate-200 px-3 py-2"
            value={duration}
            onChange={(event) => setDuration(Number(event.target.value))}
          />
        </label>
        <div className="flex items-center justify-between text-sm text-slate-500">
          <label className="flex items-center gap-2">
            <span>{t('common.sound')}</span>
            <select
              className="rounded-lg border border-slate-200 px-2 py-1"
              value={soundId}
              onChange={(event) => setSoundId(event.target.value)}
            >
              {sounds.map((sound) => (
                <option key={sound.id} value={sound.id}>
                  {sound.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={repeat} onChange={(event) => setRepeat(event.target.checked)} />
            {t('popup.repeat')}
          </label>
        </div>
        <button
          type="button"
          className="w-full rounded-xl bg-primary-500 py-2 text-white shadow-soft hover:bg-primary-600"
          onClick={handleCountdown}
        >
          {t('popup.start')}
        </button>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white/60 p-4 shadow-sm dark:bg-slate-900/40">
        <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
          <span>{t('app.upcoming')}</span>
          <span className="text-xs text-slate-400">{new Intl.DateTimeFormat(preferences.language).format(new Date())}</span>
        </div>
        <div className="mt-3 space-y-2 text-sm">
          {hydrated && events.length === 0 && <p className="text-xs text-slate-400">{t('app.empty')}</p>}
          {events.map((event) => (
            <div key={event.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-slate-600">
              <div>
                <p className="font-medium">{event.label}</p>
                <p className="text-xs text-slate-400">
                  {new Date(event.triggerAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <span className="text-xs uppercase tracking-wider text-primary-500">{event.type}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex items-center justify-between">
        <LanguageSwitcher />
        <ThemeToggle />
      </section>

      <section className="space-y-2 rounded-2xl border border-slate-100 bg-white/70 p-4 shadow-sm dark:bg-slate-900/50">
        <p className="text-sm font-semibold text-slate-600">Countdowns</p>
        {countdowns.map((timer) => (
          <div key={timer.id} className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2">
            <div>
              <p className="font-medium text-slate-600">{timer.label}</p>
              <p className="text-xs text-slate-400">
                {timer.durationMinutes} {t('common.minutes')}
              </p>
            </div>
            {timer.running ? (
              <button className="text-xs text-red-500" type="button" onClick={() => stopCountdown(timer.id)}>
                {t('popup.stop')}
              </button>
            ) : (
              <button className="text-xs text-primary-600" type="button" onClick={() => startCountdown(timer.id)}>
                {t('popup.start')}
              </button>
            )}
          </div>
        ))}
      </section>
    </div>
  );
};

export default PopupApp;
