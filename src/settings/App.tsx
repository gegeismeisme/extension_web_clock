import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { PlusCircle, Upload } from 'lucide-react';
import { useReminderStore } from '../shared/state/reminderStore';
import { usePreferences } from '../shared/hooks/usePreferences';
import LanguageSwitcher from '../shared/components/LanguageSwitcher';
import ThemeToggle from '../shared/components/ThemeToggle';
import { useStoreHydration } from '../shared/hooks/useStoreHydration';
import type { TimetableSlot } from '../shared/types';
import '../styles/global.css';
import { useTranslation } from '../shared/i18n';

const weekdays = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
];

const SettingsApp = () => {
  const { t } = useTranslation();
  usePreferences();
  const hydrated = useStoreHydration();
  const timetable = useReminderStore((state) => state.timetable);
  const intervals = useReminderStore((state) => state.intervals);
  const sounds = useReminderStore((state) => state.sounds);
  const preferences = useReminderStore((state) => state.preferences);
  const upsertTimetableSlot = useReminderStore((state) => state.upsertTimetableSlot);
  const removeTimetableSlot = useReminderStore((state) => state.removeTimetableSlot);
  const upsertIntervalPlan = useReminderStore((state) => state.upsertIntervalPlan);
  const toggleInterval = useReminderStore((state) => state.toggleInterval);
  const removeInterval = useReminderStore((state) => state.removeInterval);
  const updatePreferences = useReminderStore((state) => state.updatePreferences);
  const upsertSound = useReminderStore((state) => state.upsertSound);

  const [slotDraft, setSlotDraft] = useState<Partial<TimetableSlot>>({
    label: '',
    startTime: '08:00',
    endTime: '08:45',
    weekdays: [1, 2, 3, 4, 5],
    soundId: sounds[0]?.id ?? 'chime',
    leadMinutes: preferences.defaultLeadMinutes,
    category: 'class',
  });

  const [intervalDraft, setIntervalDraft] = useState({
    label: '40 / 10',
    workMinutes: 40,
    breakMinutes: 10,
    startTime: '08:00',
    endTime: '20:00',
    weekdays: [1, 2, 3, 4, 5],
    soundFocusId: sounds[1]?.id ?? sounds[0]?.id ?? 'bell',
    soundBreakId: sounds[0]?.id ?? 'chime',
  });

  const handleSlotSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!slotDraft.label) return;
    upsertTimetableSlot(slotDraft);
    setSlotDraft((prev) => ({ ...prev, label: '' }));
  };

  const toggleWeekday = (value: number) => {
    setSlotDraft((prev) => {
      const current = new Set(prev.weekdays ?? []);
      if (current.has(value)) {
        current.delete(value);
      } else {
        current.add(value);
      }
      return { ...prev, weekdays: [...current].sort() };
    });
  };

  const handleIntervalSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    upsertIntervalPlan({ ...intervalDraft, enabled: true });
  };

  const handleSoundUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result?.toString();
      if (dataUrl) {
        upsertSound({
          label: file.name.replace(/\.[^/.]+$/, ''),
          type: 'custom',
          dataUrl,
          description: `${Math.round(file.size / 1024)} KB`,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-6 py-8">
      <header className="rounded-3xl bg-gradient-to-r from-primary-500 via-primary-600 to-primary-700 p-8 text-white shadow-2xl">
        <p className="text-sm uppercase tracking-wider text-white/70">WebClock</p>
        <h1 className="text-3xl font-bold">Design your school bell & focus cycles</h1>
        <p className="mt-2 max-w-2xl text-white/80">
          {t('app.tagline')} - {t('settings.timetable')} / {t('settings.intervals')} / {t('settings.sounds')}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>

      <main className="space-y-8">
        <section className="rounded-3xl border border-slate-100 bg-white/80 p-6 shadow-soft backdrop-blur">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-700">{t('settings.timetable')}</h2>
            <span className="text-xs uppercase tracking-widest text-slate-400">{t('settings.newSlot')}</span>
          </div>
          <form onSubmit={handleSlotSubmit} className="grid gap-4 md:grid-cols-4">
            <label className="flex flex-col gap-1 text-sm text-slate-500">
              {t('popup.label')}
              <input
                className="rounded-2xl border border-slate-200 px-3 py-2"
                value={slotDraft.label ?? ''}
                onChange={(event) => setSlotDraft((prev) => ({ ...prev, label: event.target.value }))}
                required
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-500">
              {t('settings.startTime')}
              <input
                type="time"
                className="rounded-2xl border border-slate-200 px-3 py-2"
                value={slotDraft.startTime}
                onChange={(event) => setSlotDraft((prev) => ({ ...prev, startTime: event.target.value }))}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-500">
              {t('settings.endTime')}
              <input
                type="time"
                className="rounded-2xl border border-slate-200 px-3 py-2"
                value={slotDraft.endTime}
                onChange={(event) => setSlotDraft((prev) => ({ ...prev, endTime: event.target.value }))}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-500">
              {t('common.sound')}
              <select
                className="rounded-2xl border border-slate-200 px-3 py-2"
                value={slotDraft.soundId}
                onChange={(event) => setSlotDraft((prev) => ({ ...prev, soundId: event.target.value }))}
              >
                {sounds.map((sound) => (
                  <option key={sound.id} value={sound.id}>
                    {sound.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="col-span-full flex flex-wrap gap-2">
              {weekdays.map((day) => (
                <button
                  type="button"
                  key={day.value}
                  className={`rounded-full px-3 py-1 text-xs ${
                    slotDraft.weekdays?.includes(day.value)
                      ? 'bg-primary-500 text-white'
                      : 'border border-slate-200 text-slate-500'
                  }`}
                  onClick={() => toggleWeekday(day.value)}
                >
                  {day.label}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="col-span-full flex items-center justify-center gap-2 rounded-2xl bg-primary-500 py-3 font-medium text-white shadow-soft"
            >
              <PlusCircle size={16} />
              {t('common.add')}
            </button>
          </form>

          <div className="mt-6 space-y-3">
            {hydrated &&
              timetable.map((slot) => (
                <div
                  key={slot.id}
                  className="flex flex-wrap items-center justify-between rounded-2xl border border-slate-100 bg-white/60 px-4 py-3 text-sm text-slate-600"
                >
                  <div>
                    <p className="font-semibold">{slot.label}</p>
                    <p className="text-xs text-slate-400">
                      {slot.startTime} - {slot.endTime} / {slot.weekdays.length} days / {slot.leadMinutes}
                      {t('common.minutes')} {t('common.leadMinutes')}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="text-xs text-red-500"
                    onClick={() => removeTimetableSlot(slot.id)}
                  >
                    {t('common.delete')}
                  </button>
                </div>
              ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-100 bg-white/80 p-6 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-700">{t('settings.intervals')}</h2>
            <span className="text-xs uppercase tracking-widest text-slate-400">Pomodoro / Class</span>
          </div>
          <form onSubmit={handleIntervalSubmit} className="grid gap-4 md:grid-cols-3">
            <label className="flex flex-col gap-1 text-sm text-slate-500">
              {t('popup.label')}
              <input
                className="rounded-2xl border border-slate-200 px-3 py-2"
                value={intervalDraft.label}
                onChange={(event) => setIntervalDraft((prev) => ({ ...prev, label: event.target.value }))}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-500">
              {t('settings.workMinutes')}
              <input
                type="number"
                min={1}
                className="rounded-2xl border border-slate-200 px-3 py-2"
                value={intervalDraft.workMinutes}
                onChange={(event) => setIntervalDraft((prev) => ({ ...prev, workMinutes: Number(event.target.value) }))}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-500">
              {t('settings.breakMinutes')}
              <input
                type="number"
                min={1}
                className="rounded-2xl border border-slate-200 px-3 py-2"
                value={intervalDraft.breakMinutes}
                onChange={(event) =>
                  setIntervalDraft((prev) => ({ ...prev, breakMinutes: Number(event.target.value) }))
                }
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-500">
              {t('settings.intervalWindow')}
              <div className="flex gap-2">
                <input
                  type="time"
                  className="w-full rounded-2xl border border-slate-200 px-3 py-2"
                  value={intervalDraft.startTime}
                  onChange={(event) => setIntervalDraft((prev) => ({ ...prev, startTime: event.target.value }))}
                />
                <input
                  type="time"
                  className="w-full rounded-2xl border border-slate-200 px-3 py-2"
                  value={intervalDraft.endTime}
                  onChange={(event) => setIntervalDraft((prev) => ({ ...prev, endTime: event.target.value }))}
                />
              </div>
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-500">
              Focus sound
              <select
                className="rounded-2xl border border-slate-200 px-3 py-2"
                value={intervalDraft.soundFocusId}
                onChange={(event) => setIntervalDraft((prev) => ({ ...prev, soundFocusId: event.target.value }))}
              >
                {sounds.map((sound) => (
                  <option key={sound.id} value={sound.id}>
                    {sound.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-500">
              Break sound
              <select
                className="rounded-2xl border border-slate-200 px-3 py-2"
                value={intervalDraft.soundBreakId}
                onChange={(event) => setIntervalDraft((prev) => ({ ...prev, soundBreakId: event.target.value }))}
              >
                {sounds.map((sound) => (
                  <option key={sound.id} value={sound.id}>
                    {sound.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="col-span-full flex items-center justify-center gap-2 rounded-2xl bg-primary-500 py-3 font-medium text-white shadow-soft"
            >
              <PlusCircle size={16} />
              {t('common.add')}
            </button>
          </form>

          <div className="mt-6 space-y-3">
            {intervals.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-wrap items-center justify-between rounded-2xl border border-slate-100 bg-white/50 px-4 py-3 text-sm text-slate-600"
              >
                <div>
                  <p className="font-semibold">{plan.label}</p>
                  <p className="text-xs text-slate-400">
                    {plan.workMinutes}/{plan.breakMinutes} - {plan.startTime}-{plan.endTime}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1 text-xs text-slate-500">
                    <input
                      type="checkbox"
                      checked={plan.enabled}
                      onChange={(event) => toggleInterval(plan.id, event.target.checked)}
                    />
                    Active
                  </label>
                  <button type="button" className="text-xs text-red-500" onClick={() => removeInterval(plan.id)}>
                    {t('common.delete')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-100 bg-white/80 p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-slate-700">{t('settings.sounds')}</h2>
            <p className="text-sm text-slate-500">Upload campus anthem or exercise track</p>
            <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-primary-400 bg-primary-50 py-4 text-primary-600">
              <Upload size={16} />
              <span>Upload audio</span>
              <input type="file" accept="audio/*" className="hidden" onChange={handleSoundUpload} />
            </label>
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              {sounds.map((sound) => (
                <div key={sound.id} className="flex items-center justify-between rounded-2xl border border-slate-100 px-3 py-2">
                  <div>
                    <p className="font-medium">{sound.label}</p>
                    <p className="text-xs text-slate-400">{sound.description ?? sound.type}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

  <div className="rounded-3xl border border-slate-100 bg-white/80 p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-slate-700">{t('settings.preferences')}</h2>
            <div className="mt-4 space-y-4 text-sm text-slate-600">
              <label className="flex items-center justify-between">
                {t('preferences.notifications')}
                <input
                  type="checkbox"
                  checked={preferences.notificationsEnabled}
                  onChange={(event) => updatePreferences({ notificationsEnabled: event.target.checked })}
                />
              </label>
              <label className="flex flex-col gap-1">
                {t('preferences.volume')}
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={preferences.volume}
                  onChange={(event) => updatePreferences({ volume: Number(event.target.value) })}
                />
              </label>
              <label className="flex flex-col gap-1">
                {t('preferences.defaultLead')}
                <input
                  type="number"
                  min={0}
                  className="rounded-2xl border border-slate-200 px-3 py-2"
                  value={preferences.defaultLeadMinutes}
                  onChange={(event) => updatePreferences({ defaultLeadMinutes: Number(event.target.value) })}
                />
              </label>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default SettingsApp;
