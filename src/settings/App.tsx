import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  AlarmClock,
  Bell,
  CalendarRange,
  CheckCircle2,
  Clock3,
  History,
  Music2,
  Pencil,
  Play,
  PlusCircle,
  Repeat2,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useReminderStore } from '../shared/state/reminderStore';
import { usePreferences } from '../shared/hooks/usePreferences';
import LanguageSwitcher from '../shared/components/LanguageSwitcher';
import ThemeToggle from '../shared/components/ThemeToggle';
import { useStoreHydration } from '../shared/hooks/useStoreHydration';
import type { IntervalPlan, NotificationLogEntry, SoundProfile, TimetableSlot } from '../shared/types';
import type { ReminderEvent } from '../shared/utils/scheduler';
import '../styles/global.css';
import { useTranslation } from '../shared/i18n';
import { generateId } from '../shared/utils/id';
import { clampToWindow, minutesBetween, parseTimeToDate } from '../shared/utils/time';
import { ALARMS_STORAGE_KEY, CURATED_SOUNDS, NOTIFICATION_HISTORY_KEY } from '../shared/state/defaults';

const weekdays = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
];

type DefaultSoundKey = 'quick' | 'timetable' | 'intervalFocus' | 'intervalBreak';
const defaultSoundOrder: DefaultSoundKey[] = ['quick', 'timetable', 'intervalFocus', 'intervalBreak'];
const DEFAULT_SLOT_DURATION = 45;
const DEFAULT_INTERVAL_LABEL = '40 / 10';

type IntervalDraft = Omit<IntervalPlan, 'id'> & { id?: string };

const addMinutesToTime = (time: string, minutes: number) => {
  const base = parseTimeToDate(time, new Date());
  base.setMinutes(base.getMinutes() + minutes);
  return base.toTimeString().slice(0, 5);
};

const minutesDiff = (start: string, end: string) => {
  const startDate = parseTimeToDate(start, new Date());
  const endDate = parseTimeToDate(end, new Date());
  let diff = Math.round((endDate.getTime() - startDate.getTime()) / 60000);
  if (diff <= 0) diff += 24 * 60;
  return diff;
};

const SettingsApp = () => {
  const { t } = useTranslation();
  usePreferences();
  const hydrated = useStoreHydration();
  const uploaderRef = useRef<HTMLInputElement | null>(null);
  const timetableImportRef = useRef<HTMLInputElement | null>(null);
  const [activeNav, setActiveNav] = useState<'quick' | 'timetable' | 'intervals' | 'sounds' | 'notifications' | 'preferences'>('quick');

  const countdowns = useReminderStore((state) => state.countdowns);
  const timetable = useReminderStore((state) => state.timetable);
  const intervals = useReminderStore((state) => state.intervals);
  const sounds = useReminderStore((state) => state.sounds);
  const preferences = useReminderStore((state) => state.preferences);
  const quickTemplates = useReminderStore((state) => state.quickTemplates);
  const timetableTemplates = useReminderStore((state) => state.timetableTemplates);

  const addCountdown = useReminderStore((state) => state.addCountdown);
  const startCountdown = useReminderStore((state) => state.startCountdown);
  const stopCountdown = useReminderStore((state) => state.stopCountdown);
  const snoozeCountdown = useReminderStore((state) => state.snoozeCountdown);
  const removeCountdown = useReminderStore((state) => state.removeCountdown);
  const upsertTimetableSlot = useReminderStore((state) => state.upsertTimetableSlot);
  const removeTimetableSlot = useReminderStore((state) => state.removeTimetableSlot);
  const replaceTimetable = useReminderStore((state) => state.replaceTimetable);
  const clearTimetable = useReminderStore((state) => state.clearTimetable);
  const upsertIntervalPlan = useReminderStore((state) => state.upsertIntervalPlan);
  const toggleInterval = useReminderStore((state) => state.toggleInterval);
  const removeInterval = useReminderStore((state) => state.removeInterval);
  const updatePreferences = useReminderStore((state) => state.updatePreferences);
  const upsertSound = useReminderStore((state) => state.upsertSound);
  const removeSound = useReminderStore((state) => state.removeSound);
  const saveQuickTemplate = useReminderStore((state) => state.saveQuickTemplate);
  const removeQuickTemplate = useReminderStore((state) => state.removeQuickTemplate);
  const saveTimetableTemplate = useReminderStore((state) => state.saveTimetableTemplate);
  const applyTimetableTemplate = useReminderStore((state) => state.applyTimetableTemplate);
  const removeTimetableTemplate = useReminderStore((state) => state.removeTimetableTemplate);

  const [timerDraft, setTimerDraft] = useState({
    label: '',
    durationMinutes: 30,
    repeat: false,
    soundId: preferences.defaultSounds?.quick ?? sounds[0]?.id ?? 'chime',
  });
  const [saveTemplate, setSaveTemplate] = useState(false);

  const [slotDraft, setSlotDraft] = useState<Partial<TimetableSlot>>({
    label: '',
    startTime: '08:00',
    endTime: '08:45',
    weekdays: [1, 2, 3, 4, 5],
    soundId: preferences.defaultSounds?.timetable ?? sounds[0]?.id ?? 'chime',
    leadMinutes: preferences.defaultLeadMinutes,
    category: 'class',
  });

  const createDefaultIntervalDraft = (): IntervalDraft => ({
    label: DEFAULT_INTERVAL_LABEL,
    workMinutes: 40,
    breakMinutes: 10,
    startTime: '08:00',
    endTime: '20:00',
    weekdays: [1, 2, 3, 4, 5],
    soundFocusId: preferences.defaultSounds?.intervalFocus ?? sounds[1]?.id ?? sounds[0]?.id ?? 'bell',
    soundBreakId: preferences.defaultSounds?.intervalBreak ?? sounds[0]?.id ?? 'chime',
    enabled: true,
    windows: [
      {
        id: generateId('win'),
        label: 'Morning',
        startTime: '08:00',
        endTime: '12:00',
      },
      {
        id: generateId('win'),
        label: 'Afternoon',
        startTime: '13:00',
        endTime: '17:00',
      },
    ],
  });
  const [intervalDraft, setIntervalDraft] = useState<IntervalDraft>(createDefaultIntervalDraft);
  const [editingIntervalId, setEditingIntervalId] = useState<string | null>(null);
  const [previewingSoundId, setPreviewingSoundId] = useState<string | null>(null);
  const [notificationHistory, setNotificationHistory] = useState<NotificationLogEntry[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<ReminderEvent[]>([]);
  const sortedUpcomingEvents = useMemo(
    () => [...upcomingEvents].sort((a, b) => a.triggerAt - b.triggerAt),
    [upcomingEvents],
  );

  useEffect(() => {
    setTimerDraft((prev) => {
      const hasSound = prev.soundId && sounds.some((sound) => sound.id === prev.soundId);
      if (hasSound) return prev;
      return {
        ...prev,
        soundId: preferences.defaultSounds.quick ?? sounds[0]?.id ?? 'chime',
      };
    });
  }, [sounds, preferences.defaultSounds.quick]);

  useEffect(() => {
    setSlotDraft((prev) => {
      const hasSound = prev.soundId && sounds.some((sound) => sound.id === prev.soundId);
      if (hasSound) return prev;
      return {
        ...prev,
        soundId: preferences.defaultSounds.timetable ?? sounds[0]?.id ?? 'chime',
      };
    });
  }, [sounds, preferences.defaultSounds.timetable]);

  useEffect(() => {
    setIntervalDraft((prev) => {
      let nextFocus = prev.soundFocusId;
      let nextBreak = prev.soundBreakId;
      if (!nextFocus || !sounds.some((sound) => sound.id === nextFocus)) {
        nextFocus = preferences.defaultSounds.intervalFocus ?? sounds[0]?.id ?? 'bell';
      }
      if (!nextBreak || !sounds.some((sound) => sound.id === nextBreak)) {
        nextBreak = preferences.defaultSounds.intervalBreak ?? sounds[0]?.id ?? 'chime';
      }
      if (nextFocus === prev.soundFocusId && nextBreak === prev.soundBreakId) {
        return prev;
      }
      return {
        ...prev,
        soundFocusId: nextFocus,
        soundBreakId: nextBreak,
      };
    });
  }, [sounds, preferences.defaultSounds.intervalFocus, preferences.defaultSounds.intervalBreak]);

  useEffect(() => {
    const runtimeChrome = globalThis.chrome;
    if (!runtimeChrome?.storage?.local) return;
    const key = NOTIFICATION_HISTORY_KEY;
    let mounted = true;

    const loadHistory = async () => {
      try {
        const result = await runtimeChrome.storage.local.get([key]);
        if (mounted) {
          setNotificationHistory((result?.[key] as NotificationLogEntry[]) ?? []);
        }
      } catch (error) {
        console.error('Failed to load notification history', error);
      }
    };

    loadHistory();

    const handleStorageChange = (changes: Record<string, chrome.storage.StorageChange>, areaName: chrome.storage.AreaName) => {
      if (areaName === 'local' && Object.prototype.hasOwnProperty.call(changes, key)) {
        setNotificationHistory((changes[key].newValue as NotificationLogEntry[]) ?? []);
      }
    };

    runtimeChrome.storage.onChanged.addListener(handleStorageChange);

    return () => {
      mounted = false;
      runtimeChrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  useEffect(() => {
    const runtimeChrome = globalThis.chrome;
    if (!runtimeChrome?.storage?.local) return;
    const key = ALARMS_STORAGE_KEY;
    let mounted = true;

    const loadUpcoming = async () => {
      try {
        const result = await runtimeChrome.storage.local.get([key]);
        if (mounted) {
          setUpcomingEvents((result?.[key] as ReminderEvent[]) ?? []);
        }
      } catch (error) {
        console.error('Failed to load upcoming events', error);
      }
    };

    loadUpcoming();

    const handleStorageChange = (changes: Record<string, chrome.storage.StorageChange>, areaName: chrome.storage.AreaName) => {
      if (areaName === 'local' && Object.prototype.hasOwnProperty.call(changes, key)) {
        setUpcomingEvents((changes[key].newValue as ReminderEvent[]) ?? []);
      }
    };

    runtimeChrome.storage.onChanged.addListener(handleStorageChange);

    return () => {
      mounted = false;
      runtimeChrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  const navItems = useMemo(
    () => [
      { id: 'quick', icon: AlarmClock, label: t('settings.quickTimers'), description: t('settings.quickTimersDesc') },
      { id: 'timetable', icon: CalendarRange, label: t('settings.timetable'), description: t('settings.timetableDesc') },
      { id: 'intervals', icon: Repeat2, label: t('settings.intervals'), description: t('settings.intervalsDesc') },
      { id: 'sounds', icon: Music2, label: t('settings.sounds'), description: t('settings.soundsDesc') },
      { id: 'notifications', icon: Bell, label: t('settings.notifications'), description: t('settings.notificationsDesc') },
      { id: 'preferences', icon: SlidersHorizontal, label: t('settings.preferences'), description: t('settings.preferencesDesc') },
    ],
    [t],
  );

  const curatedSuggestions = useMemo(
    () => CURATED_SOUNDS.filter((candidate) => !sounds.some((sound) => sound.id === candidate.id)),
    [sounds],
  );

  const defaultSoundLabels = useMemo<Record<DefaultSoundKey, string>>(
    () => ({
      quick: t('sounds.defaultQuick'),
      timetable: t('sounds.defaultTimetable'),
      intervalFocus: t('sounds.defaultFocus'),
      intervalBreak: t('sounds.defaultBreak'),
    }),
    [t],
  );

  const badgeModeOptions = useMemo(
    () => [
      { value: 'off', label: t('preferences.badgeOff') },
      { value: 'next', label: t('preferences.badgeNext') },
      { value: 'count', label: t('preferences.badgeCount') },
    ],
    [t],
  );
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(interval);
  }, []);

  const formatRemaining = useCallback(
    (ms: number) => {
      if (ms <= 0) return t('settings.done');
      const totalSeconds = Math.floor(ms / 1_000);
      const hours = Math.floor(totalSeconds / 3_600);
      const minutes = Math.floor((totalSeconds % 3_600) / 60);
      const seconds = totalSeconds % 60;
      if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
      if (minutes > 0) return `${minutes}m ${seconds}s`;
      return `${seconds}s`;
    },
    [t],
  );

  const handleTimerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!timerDraft.label) return;
    const timerId = addCountdown({
      label: timerDraft.label,
      durationMinutes: timerDraft.durationMinutes,
      soundId: timerDraft.soundId,
      repeat: timerDraft.repeat,
    });
    startCountdown(timerId);
    if (saveTemplate) {
      saveQuickTemplate({
        label: timerDraft.label,
        durationMinutes: timerDraft.durationMinutes,
        soundId: timerDraft.soundId,
        repeat: timerDraft.repeat,
      });
      setSaveTemplate(false);
    }
    setTimerDraft((prev) => ({ ...prev, label: '' }));
  };

  const launchTemplate = (templateId: string) => {
    const template = quickTemplates.find((item) => item.id === templateId);
    if (!template) return;
    const timerId = addCountdown({
      label: template.label,
      durationMinutes: template.durationMinutes,
      soundId: template.soundId,
      repeat: template.repeat,
    });
    startCountdown(timerId);
  };

  const fillFromTemplate = (templateId: string) => {
    const template = quickTemplates.find((item) => item.id === templateId);
    if (!template) return;
    setTimerDraft({
      label: template.label,
      durationMinutes: template.durationMinutes,
      soundId: template.soundId,
      repeat: template.repeat,
    });
    setActiveNav('quick');
  };

  const handleSlotSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!slotDraft.label) return;
    upsertTimetableSlot(slotDraft);
    setSlotDraft((prev) => ({ ...prev, label: '' }));
  };

  const handleStartTimeChange = (value: string) => {
    setSlotDraft((prev) => {
      const duration =
        prev.startTime && prev.endTime ? minutesDiff(prev.startTime, prev.endTime) : DEFAULT_SLOT_DURATION;
      return {
        ...prev,
        startTime: value,
        endTime: addMinutesToTime(value, duration),
      };
    });
  };

  const handleQuickDuration = (minutesToAdd: number) => {
    setSlotDraft((prev) => {
      const baseStart = prev.startTime ?? '08:00';
      return {
        ...prev,
        endTime: addMinutesToTime(baseStart, minutesToAdd),
      };
    });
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
    upsertIntervalPlan({
      ...intervalDraft,
      id: editingIntervalId ?? intervalDraft.id,
      enabled: intervalDraft.enabled ?? true,
      windows: intervalDraft.windows?.map((window) => ({ ...window })),
    });
    setIntervalDraft(createDefaultIntervalDraft());
    setEditingIntervalId(null);
  };

  const addIntervalWindow = () => {
    setIntervalDraft((prev) => ({
      ...prev,
      windows: [
        ...(prev.windows ?? []),
        {
          id: generateId('win'),
          label: `Window ${prev.windows ? prev.windows.length + 1 : 1}`,
          startTime: '08:00',
          endTime: '10:00',
        },
      ],
    }));
  };

  const updateIntervalWindow = (id: string, patch: Partial<{ label: string; startTime: string; endTime: string }>) => {
    setIntervalDraft((prev) => ({
      ...prev,
      windows: prev.windows?.map((window) => (window.id === id ? { ...window, ...patch } : window)),
    }));
  };

  const handleEditInterval = (plan: (typeof intervals)[number]) => {
    setEditingIntervalId(plan.id);
    setIntervalDraft({
      ...plan,
      windows: plan.windows?.map((window) => ({ ...window })) ?? [],
    });
    setActiveNav('intervals');
  };

  const handleCancelIntervalEdit = () => {
    setEditingIntervalId(null);
    setIntervalDraft(createDefaultIntervalDraft());
  };

  const removeIntervalWindow = (id: string) => {
    setIntervalDraft((prev) => ({
      ...prev,
      windows: prev.windows?.filter((window) => window.id !== id),
    }));
  };

  const handleSoundPreview = useCallback(
    async (sound: SoundProfile) => {
      const runtime = globalThis.chrome?.runtime;
      if (!runtime?.sendMessage) return;
      setPreviewingSoundId(sound.id);
      try {
        await runtime.sendMessage({ type: 'sounds:preview', payload: { sound } });
      } catch (error) {
        console.error('Failed to preview sound', error);
      } finally {
        setPreviewingSoundId((current) => (current === sound.id ? null : current));
      }
    },
    [],
  );

  const handleSetDefaultSound = useCallback(
    (key: DefaultSoundKey, soundId: string) => {
      updatePreferences({
        defaultSounds: {
          ...preferences.defaultSounds,
          [key]: soundId,
        },
      });
    },
    [preferences.defaultSounds, updatePreferences],
  );

  const handleAddCuratedSound = useCallback(
    (sound: SoundProfile) => {
      upsertSound(sound);
    },
    [upsertSound],
  );

  const handleClearNotificationHistory = useCallback(async () => {
    const runtimeChrome = globalThis.chrome;
    if (!runtimeChrome?.storage?.local) return;
    try {
      await runtimeChrome.storage.local.set({ [NOTIFICATION_HISTORY_KEY]: [] });
    } catch (error) {
      console.error('Failed to clear notification history', error);
    }
  }, []);

  const formatHistoryTimestamp = useCallback(
    (timestamp: number) =>
      new Date(timestamp).toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    [],
  );

  const formatEventCountdown = useCallback((timestamp: number) => {
    const diff = timestamp - Date.now();
    if (diff <= 0) return t('notifications.now');
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) {
      return t('notifications.inMinutes', { count: minutes });
    }
    const hours = Math.floor(minutes / 60);
    return t('notifications.inHours', { count: hours });
  }, [t]);

  const handleSnoozeCountdown = useCallback(
    (id: string, minutes = 5) => {
      snoozeCountdown(id, minutes);
    },
    [snoozeCountdown],
  );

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
        if (uploaderRef.current) uploaderRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportTimetable = () => {
    const blob = new Blob([JSON.stringify(timetable, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'webclock-timetable.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportTimetable = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const data = JSON.parse(raw);
      if (!Array.isArray(data)) throw new Error('Invalid timetable file');
      const normalized = data.map((slot) => ({
        id: slot.id ?? generateId('slot'),
        label: String(slot.label ?? 'Lesson'),
        startTime: slot.startTime ?? '08:00',
        endTime: slot.endTime ?? '08:45',
        weekdays: Array.isArray(slot.weekdays) ? slot.weekdays.map(Number) : [1, 2, 3, 4, 5],
        leadMinutes: Number.isFinite(slot.leadMinutes) ? Number(slot.leadMinutes) : preferences.defaultLeadMinutes,
        soundId: slot.soundId ?? sounds[0]?.id ?? 'chime',
        category: slot.category ?? 'class',
      }));
      replaceTimetable(normalized);
      alert('Timetable imported successfully');
    } catch (error) {
      console.error('Failed to import timetable', error);
      alert('Import failed: invalid file');
    } finally {
      if (event.target) event.target.value = '';
    }
  };

  const handleClearTimetable = () => {
    if (window.confirm(t('settings.confirmClear'))) {
      clearTimetable();
    }
  };

  const renderQuickTimers = () => (
    <section className="space-y-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">{t('settings.quickTimers')}</h2>
        <p className="text-sm text-slate-500">{t('settings.quickTimersDesc')}</p>
      </div>
      <form onSubmit={handleTimerSubmit} className="grid gap-4 md:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm text-slate-500">
          {t('popup.label')}
          <input
            className="rounded-2xl border border-slate-200 px-3 py-2"
            value={timerDraft.label}
            onChange={(event) => setTimerDraft((prev) => ({ ...prev, label: event.target.value }))}
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-slate-500">
          {t('popup.duration')}
          <input
            type="number"
            min={1}
            className="rounded-2xl border border-slate-200 px-3 py-2"
            value={timerDraft.durationMinutes}
            onChange={(event) => setTimerDraft((prev) => ({ ...prev, durationMinutes: Number(event.target.value) }))}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-slate-500">
          {t('common.sound')}
          <select
            className="rounded-2xl border border-slate-200 px-3 py-2"
            value={timerDraft.soundId}
            onChange={(event) => setTimerDraft((prev) => ({ ...prev, soundId: event.target.value }))}
          >
            {sounds.map((sound) => (
              <option key={sound.id} value={sound.id}>
                {sound.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-500">
          <input
            type="checkbox"
            checked={timerDraft.repeat}
            onChange={(event) => setTimerDraft((prev) => ({ ...prev, repeat: event.target.checked }))}
          />
          {t('popup.repeat')}
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-500">
          <input type="checkbox" checked={saveTemplate} onChange={(event) => setSaveTemplate(event.target.checked)} />
          {t('settings.saveTemplate')}
        </label>
        <button
          type="submit"
          className="col-span-full flex items-center justify-center gap-2 rounded-2xl bg-primary-500 py-3 font-medium text-white shadow-soft"
        >
          <PlusCircle size={16} />
          {t('settings.quickCreate')}
        </button>
      </form>

      <div className="space-y-3">
        {hydrated && countdowns.length === 0 && <p className="text-sm text-slate-400">{t('settings.quickEmpty')}</p>}
        {countdowns.map((timer) => {
          const remainingMs =
            timer.running && timer.nextTrigger ? Math.max(0, timer.nextTrigger - now) : null;
          const remainingLabel =
            remainingMs !== null ? `${t('settings.remaining')}: ${formatRemaining(remainingMs)}` : null;
          return (
            <div
              key={timer.id}
              className="flex flex-wrap items-center justify-between rounded-2xl border border-slate-100 bg-white/80 px-4 py-3 text-sm text-slate-700"
            >
              <div>
                <p className="font-semibold">{timer.label}</p>
                <p className="text-xs text-slate-400">
                  {timer.durationMinutes} {t('common.minutes')} · {timer.repeat ? t('popup.repeat') : 'One-off'}
                </p>
                {remainingLabel && <p className="text-xs text-primary-600">{remainingLabel}</p>}
              </div>
              <div className="flex items-center gap-3 text-xs">
                {timer.running ? (
                  <>
                    <button className="text-red-500" type="button" onClick={() => stopCountdown(timer.id)}>
                      {t('popup.stop')}
                    </button>
                    <button
                      className="text-primary-600"
                      type="button"
                      onClick={() => {
                        stopCountdown(timer.id);
                        setTimeout(() => startCountdown(timer.id), 50);
                      }}
                    >
                      {t('settings.restart')}
                    </button>
                  </>
                ) : (
                  <button className="text-primary-600" type="button" onClick={() => startCountdown(timer.id)}>
                    {t('popup.start')}
                  </button>
                )}
                <button className="text-slate-400" type="button" onClick={() => removeCountdown(timer.id)}>
                  {t('common.delete')}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-dashed border-slate-200 p-4">
        <p className="text-sm font-semibold text-slate-700">{t('settings.quickTemplates')}</p>
        <p className="text-xs text-slate-500">{t('settings.quickTemplatesDesc')}</p>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {quickTemplates.map((template) => (
            <div
              key={template.id}
              className="rounded-2xl border border-slate-100 bg-white/70 px-4 py-3 text-sm text-slate-700"
            >
              <p className="font-semibold">{template.label}</p>
              <p className="text-xs text-slate-400">
                {template.durationMinutes} {t('common.minutes')} · {template.repeat ? t('popup.repeat') : 'One-off'}
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                <button className="text-primary-600" type="button" onClick={() => launchTemplate(template.id)}>
                  {t('settings.templateStart')}
                </button>
                <button className="text-slate-500" type="button" onClick={() => fillFromTemplate(template.id)}>
                  {t('settings.templateUse')}
                </button>
                {!template.builtIn && (
                  <button
                    className="text-red-500"
                    type="button"
                    onClick={() => removeQuickTemplate(template.id)}
                  >
                    {t('common.delete')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        {quickTemplates.length === 0 && (
          <p className="mt-3 text-xs text-slate-400">{t('settings.templateEmpty')}</p>
        )}
      </div>
    </section>
  );

  const [newTemplateName, setNewTemplateName] = useState('');
  const handleSaveTemplate = () => {
    if (!newTemplateName.trim()) {
      alert('Name is required');
      return;
    }
    saveTimetableTemplate({
      name: newTemplateName.trim(),
      slots: timetable.map((slot) => ({ ...slot })),
    });
    setNewTemplateName('');
    alert('Template saved');
  };

  const handleOverwriteTemplate = (templateId: string) => {
    const template = timetableTemplates.find((tpl) => tpl.id === templateId);
    if (!template) return;
    saveTimetableTemplate({
      ...template,
      slots: timetable.map((slot) => ({ ...slot })),
    });
    alert(t('settings.templateUpdated'));
  };

  const getPlanWindows = useCallback(
    (plan: (typeof intervals)[number]) =>
      plan.windows?.length
        ? plan.windows
        : [
            {
              id: `${plan.id}-default`,
              label: 'Default',
              startTime: plan.startTime,
              endTime: plan.endTime,
            },
          ],
    [],
  );

  const calculateFocusMinutes = useCallback(
    (plan: (typeof intervals)[number]) => {
      const cycleMinutes = plan.workMinutes + plan.breakMinutes;
      if (cycleMinutes <= 0) return 0;
      return getPlanWindows(plan).reduce((total, window) => {
        const { start, end } = clampToWindow(window.startTime, window.endTime, new Date());
        const windowMinutes = Math.max(0, minutesBetween(start, end));
        return total + (windowMinutes / cycleMinutes) * plan.workMinutes;
      }, 0);
    },
    [getPlanWindows],
  );

  const intervalSummaries = useMemo(
    () =>
      intervals.map((plan) => ({
        id: plan.id,
        label: plan.label,
        focusMinutes: Math.round(calculateFocusMinutes(plan)),
      })),
    [intervals, calculateFocusMinutes],
  );

  const renderTimetable = () => (
    <section className="space-y-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">{t('settings.timetable')}</h2>
          <p className="text-sm text-slate-500">{t('settings.timetableDesc')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs uppercase tracking-widest text-slate-400">{t('settings.newSlot')}</span>
          <button
            type="button"
            onClick={handleExportTimetable}
            className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 hover:bg-slate-100"
          >
            {t('settings.exportTimetable')}
          </button>
          <button
            type="button"
            onClick={() => timetableImportRef.current?.click()}
            className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 hover:bg-slate-100"
          >
            {t('settings.importTimetable')}
          </button>
          <button
            type="button"
            onClick={handleClearTimetable}
            className="rounded-full border border-red-200 px-3 py-1 text-xs text-red-500 hover:bg-red-50"
          >
            {t('settings.clearTimetable')}
          </button>
          <input
            ref={timetableImportRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportTimetable}
          />
        </div>
      </div>
      <div className="rounded-2xl border border-dashed border-slate-200 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            className="rounded-2xl border border-slate-200 px-3 py-2 text-sm"
            placeholder={t('settings.saveCurrentTemplate')}
            value={newTemplateName}
            onChange={(event) => setNewTemplateName(event.target.value)}
          />
          <button
            type="button"
            className="rounded-full bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-soft disabled:opacity-50"
            onClick={handleSaveTemplate}
            disabled={timetable.length === 0}
          >
            {t('common.save')}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">{t('settings.timetableTemplateDesc')}</p>
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {timetableTemplates.map((template) => (
            <div
              key={template.id}
              className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white/80 px-4 py-3 text-sm text-slate-700"
            >
              <div>
                <p className="font-semibold">{template.name}</p>
                <p className="text-xs text-slate-400">{template.slots.length} slots</p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  className="text-primary-600"
                  onClick={() => applyTimetableTemplate(template.id)}
                >
                  {t('settings.applyTemplate')}
                </button>
                {!template.builtIn && (
                  <>
                    <button
                      type="button"
                      className="text-slate-500 inline-flex items-center gap-1"
                      onClick={() => handleOverwriteTemplate(template.id)}
                    >
                      {t('settings.updateTemplate')}
                    </button>
                    <button
                      type="button"
                      className="text-slate-500 inline-flex items-center gap-1"
                      onClick={() => {
                        const name = prompt(t('settings.rename') || '', template.name);
                        if (name) {
                          saveTimetableTemplate({ ...template, name });
                        }
                      }}
                    >
                      <Pencil size={12} />
                      {t('settings.rename')}
                    </button>
                  </>
                )}
                {!template.builtIn && (
                  <button
                    type="button"
                    className="text-red-500"
                    onClick={() => removeTimetableTemplate(template.id)}
                  >
                    {t('common.delete')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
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
            onChange={(event) => handleStartTimeChange(event.target.value)}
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
          <div className="mt-2 flex flex-wrap gap-2">
            {[15, 30, 45, 60].map((minutesOption) => (
              <button
                key={minutesOption}
                type="button"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-500 hover:border-primary-200 hover:text-primary-600"
                onClick={() => handleQuickDuration(minutesOption)}
              >
                +{minutesOption}m
              </button>
            ))}
          </div>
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
        <div className="col-span-full flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary-500 py-3 font-medium text-white shadow-soft min-w-[140px]"
          >
            <PlusCircle size={16} />
            {editingIntervalId ? t('common.save') : t('common.add')}
          </button>
          {editingIntervalId && (
            <button
              type="button"
              className="inline-flex flex-1 items-center justify-center rounded-2xl border border-slate-200 py-3 text-sm font-medium text-slate-600 min-w-[140px]"
              onClick={handleCancelIntervalEdit}
            >
              {t('common.cancel')}
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {hydrated &&
          timetable.map((slot) => (
            <div
              key={slot.id}
              className="flex flex-wrap items-center justify-between rounded-2xl border border-slate-100 bg-white/80 px-4 py-3 text-sm text-slate-700"
            >
              <div>
                <p className="font-semibold">{slot.label}</p>
                <p className="text-xs text-slate-400">
                  {slot.startTime} - {slot.endTime} · {slot.weekdays.length} days · {slot.leadMinutes}
                  {t('common.minutes')} {t('common.leadMinutes')}
                </p>
              </div>
              <button type="button" className="text-xs text-red-500" onClick={() => removeTimetableSlot(slot.id)}>
                {t('common.delete')}
              </button>
            </div>
          ))}
      </div>
    </section>
  );

  const renderIntervals = () => (
    <section className="space-y-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">{t('settings.intervals')}</h2>
          <p className="text-sm text-slate-500">{t('settings.intervalsDesc')}</p>
        </div>
        <span className="text-xs uppercase tracking-widest text-slate-400">Pomodoro / Class</span>
      </div>
      {intervalSummaries.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {intervalSummaries.map((summary) => (
            <div key={summary.id} className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm">
              <p className="font-semibold text-slate-700">{summary.label}</p>
              <p className="text-xs text-slate-500">
                {t('settings.dailyFocus')}: <span className="font-semibold text-primary-600">{summary.focusMinutes}</span>{' '}
                {t('common.minutes')}
              </p>
            </div>
          ))}
        </div>
      )}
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
            onChange={(event) => setIntervalDraft((prev) => ({ ...prev, breakMinutes: Number(event.target.value) }))}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-slate-500 md:col-span-3">
          {t('settings.intervalWindow')}
          <div className="flex gap-2">
            <input
              type="time"
              className="flex-1 rounded-2xl border border-slate-200 px-3 py-2"
              value={intervalDraft.startTime}
              onChange={(event) => setIntervalDraft((prev) => ({ ...prev, startTime: event.target.value }))}
            />
            <input
              type="time"
              className="flex-1 rounded-2xl border border-slate-200 px-3 py-2"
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
        <div className="col-span-full space-y-2 rounded-2xl border border-dashed border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-600">Day windows</p>
            <button
              type="button"
              className="text-xs text-primary-600"
              onClick={addIntervalWindow}
            >
              + Window
            </button>
          </div>
          {(intervalDraft.windows ?? []).map((window) => (
            <div key={window.id} className="grid gap-2 rounded-2xl border border-slate-100 bg-white/80 px-3 py-2 md:grid-cols-4">
              <input
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm md:col-span-1"
                value={window.label}
                onChange={(event) => updateIntervalWindow(window.id, { label: event.target.value })}
              />
              <input
                type="time"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                value={window.startTime}
                onChange={(event) => updateIntervalWindow(window.id, { startTime: event.target.value })}
              />
              <input
                type="time"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                value={window.endTime}
                onChange={(event) => updateIntervalWindow(window.id, { endTime: event.target.value })}
              />
              <button
                type="button"
                className="text-xs text-red-500"
                onClick={() => removeIntervalWindow(window.id)}
              >
                {t('common.delete')}
              </button>
            </div>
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

      <div className="space-y-3">
        {intervals.map((plan) => (
          <div
            key={plan.id}
            className="flex flex-wrap items-center justify-between rounded-2xl border border-slate-100 bg-white/80 px-4 py-3 text-sm text-slate-700"
          >
            <div>
              <p className="font-semibold">{plan.label}</p>
              <p className="text-xs text-slate-400">
                {plan.workMinutes}/{plan.breakMinutes} · {plan.startTime}-{plan.endTime}
              </p>
              <div className="mt-1 text-xs text-slate-400">
                {getPlanWindows(plan).map((window) => (
                  <span key={window.id} className="mr-2 inline-flex rounded-full bg-slate-100 px-2 py-0.5">
                    {window.label}: {window.startTime}-{window.endTime}
                  </span>
                ))}
              </div>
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
              <button
                type="button"
                className="text-xs text-slate-500"
                onClick={() => handleEditInterval(plan)}
              >
                {t('common.edit')}
              </button>
              <button type="button" className="text-xs text-red-500" onClick={() => removeInterval(plan.id)}>
                {t('common.delete')}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  const renderSounds = () => {
    const resolveSoundLabel = (soundId?: string) =>
      sounds.find((sound) => sound.id === soundId)?.label ?? t('sounds.unassigned');

    return (
      <section className="space-y-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">{t('settings.sounds')}</h2>
            <p className="text-sm text-slate-500">{t('settings.soundsDesc')}</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-dashed border-primary-300 px-3 py-1 text-sm font-medium text-primary-600"
            onClick={() => uploaderRef.current?.click()}
          >
            <Upload size={14} />
            {t('sounds.upload')}
          </button>
        </div>
        <div className="rounded-2xl bg-slate-50/70 px-4 py-3 text-sm text-slate-600">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t('sounds.currentDefaults')}</p>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {defaultSoundOrder.map((key) => (
              <div key={key} className="rounded-2xl border border-slate-100 bg-white/80 px-3 py-2">
                <p className="text-xs uppercase tracking-wide text-slate-400">{defaultSoundLabels[key]}</p>
                <p className="text-sm font-semibold text-slate-700">{resolveSoundLabel(preferences.defaultSounds[key])}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-3 text-sm text-slate-500">
          {sounds.length === 0 && (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-white/60 px-4 py-3 text-center text-xs">
              {t('sounds.empty')}
            </p>
          )}
          {sounds.map((sound) => {
            const isPreviewing = previewingSoundId === sound.id;
            return (
              <div
                key={sound.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white/90 px-4 py-3 shadow-soft md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="font-semibold text-slate-700">{sound.label}</p>
                  <p className="text-xs text-slate-400">{sound.description ?? sound.type}</p>
                  {sound.tags?.length ? (
                    <div className="mt-2 flex flex-wrap gap-1 text-[10px] uppercase tracking-wide text-slate-400">
                      {sound.tags.map((tag) => (
                        <span key={`${sound.id}-${tag}`} className="rounded-full bg-slate-100 px-2 py-0.5">
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="flex flex-col gap-2 md:items-end">
                  <button
                    type="button"
                    onClick={() => handleSoundPreview(sound)}
                    disabled={isPreviewing}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-primary-200 hover:text-primary-600 disabled:opacity-50"
                  >
                    <Play size={12} className={isPreviewing ? 'text-primary-500' : ''} />
                    {isPreviewing ? t('sounds.previewing') : t('sounds.preview')}
                  </button>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {defaultSoundOrder.map((key) => {
                      const isActive = preferences.defaultSounds[key] === sound.id;
                      return (
                        <button
                          key={`${sound.id}-${key}`}
                          type="button"
                          onClick={() => handleSetDefaultSound(key, sound.id)}
                          disabled={isActive}
                          className={`rounded-full border px-3 py-1 transition ${
                            isActive
                              ? 'border-primary-500 bg-primary-50 text-primary-700'
                              : 'border-slate-200 text-slate-500 hover:border-primary-200 hover:text-primary-600'
                          } disabled:cursor-default`}
                        >
                          <span className="inline-flex items-center gap-1">
                            {isActive && <CheckCircle2 size={12} />}
                            {isActive
                              ? t('sounds.currentFor', { target: defaultSoundLabels[key] })
                              : t('sounds.setFor', { target: defaultSoundLabels[key] })}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {sound.type === 'custom' && (
                    <button type="button" className="text-xs text-red-500" onClick={() => removeSound(sound.id)}>
                      {t('common.delete')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {curatedSuggestions.length > 0 && (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Sparkles size={16} className="text-primary-500" />
              {t('sounds.curatedTitle')}
            </div>
            <p className="mt-1 text-xs text-slate-500">{t('sounds.curatedDesc')}</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {curatedSuggestions.map((sound) => {
                const isPreviewing = previewingSoundId === sound.id;
                return (
                  <div key={sound.id} className="rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-soft">
                    <p className="text-sm font-semibold text-slate-700">{sound.label}</p>
                    <p className="text-xs text-slate-400">{sound.description ?? sound.type}</p>
                    {sound.tags?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1 text-[10px] uppercase tracking-wide text-slate-400">
                        {sound.tags.map((tag) => (
                          <span key={`${sound.id}-curated-${tag}`} className="rounded-full bg-slate-100 px-2 py-0.5">
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => handleSoundPreview(sound)}
                        disabled={isPreviewing}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-slate-600 transition hover:border-primary-200 hover:text-primary-600 disabled:opacity-50"
                      >
                        <Play size={12} />
                        {isPreviewing ? t('sounds.previewing') : t('sounds.preview')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddCuratedSound(sound)}
                        className="inline-flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-primary-700 transition hover:border-primary-300"
                      >
                        <PlusCircle size={12} />
                        {t('sounds.addToLibrary')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    );
  };

  const renderNotifications = () => (
    <section className="space-y-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">{t('settings.notifications')}</h2>
        <p className="text-sm text-slate-500">{t('settings.notificationsDesc')}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-sm text-slate-600">
          {t('preferences.notifications')}
          <input
            type="checkbox"
            checked={preferences.notificationsEnabled}
            onChange={(event) => updatePreferences({ notificationsEnabled: event.target.checked })}
          />
        </label>
        <label className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-sm text-slate-600">
          {t('preferences.vibration')}
          <input
            type="checkbox"
            checked={preferences.vibrationEnabled}
            onChange={(event) => updatePreferences({ vibrationEnabled: event.target.checked })}
            disabled={!preferences.notificationsEnabled}
          />
        </label>
        <label className="flex flex-col gap-1 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-sm text-slate-600">
          {t('preferences.badgeLabel')}
          <select
            className="rounded-2xl border border-slate-200 px-3 py-2 text-sm"
            value={preferences.badgeMode}
            onChange={(event) => updatePreferences({ badgeMode: event.target.value as typeof preferences.badgeMode })}
          >
            {badgeModeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-400">{t('preferences.badgeHint')}</p>
        </label>
      </div>
      <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Clock3 size={16} />
          {t('notifications.upcomingTitle')}
        </div>
        {sortedUpcomingEvents.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-400">
            {t('notifications.upcomingEmpty')}
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {sortedUpcomingEvents.map((event) => {
              const isCountdown = event.type === 'countdown';
              const typeLabel = t(`preferences.historyType.${event.type}`);
              return (
                <li key={event.id} className="space-y-2 rounded-2xl border border-white bg-white/90 px-4 py-3 shadow-soft">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-700">{event.label}</p>
                      <p className="text-xs text-slate-400">
                        {new Date(event.triggerAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ·{' '}
                        {formatEventCountdown(event.triggerAt)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5">{typeLabel}</span>
                      {event.lead ? (
                        <span className="rounded-full bg-primary-50 px-2 py-0.5 text-primary-600">{t('preferences.historyLead')}</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {isCountdown ? (
                      <>
                        <button
                          type="button"
                          className="rounded-full border border-primary-200 bg-primary-50 px-3 py-1 font-semibold text-primary-700 hover:border-primary-300"
                          onClick={() => handleSnoozeCountdown(event.id, 5)}
                        >
                          {t('notifications.snooze')}
                        </button>
                        <button
                          type="button"
                          className="rounded-full border border-slate-200 px-3 py-1 font-semibold text-slate-500 hover:border-primary-200 hover:text-primary-600"
                          onClick={() => stopCountdown(event.id)}
                        >
                          {t('notifications.stop')}
                        </button>
                      </>
                    ) : (
                      <span className="rounded-full border border-slate-200 px-3 py-1 text-slate-400">{t('notifications.readonly')}</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <History size={16} />
            {t('preferences.historyTitle')}
          </div>
          <button
            type="button"
            onClick={handleClearNotificationHistory}
            disabled={notificationHistory.length === 0}
            className="text-xs font-semibold text-slate-500 disabled:opacity-40"
          >
            {t('preferences.clearHistory')}
          </button>
        </div>
        {notificationHistory.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-400">
            {t('preferences.historyEmpty')}
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {notificationHistory.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-white bg-white/90 px-4 py-3 text-sm text-slate-600 shadow-soft"
              >
                <div>
                  <p className="font-semibold text-slate-700">{item.label}</p>
                  <p className="text-xs text-slate-400">{formatHistoryTimestamp(item.firedAt)}</p>
                </div>
                <div className="flex flex-col items-end gap-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5">{t(`preferences.historyType.${item.type}`)}</span>
                  {item.lead ? (
                    <span className="rounded-full bg-primary-50 px-2 py-0.5 text-primary-600">{t('preferences.historyLead')}</span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
  const renderPreferences = () => (
    <section className="space-y-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">{t('settings.preferences')}</h2>
        <p className="text-sm text-slate-500">{t('settings.preferencesDesc')}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-sm text-slate-600">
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
        <label className="flex flex-col gap-1 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-sm text-slate-600">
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
    </section>
  );

  const renderActiveSection = () => {
    switch (activeNav) {
      case 'quick':
        return renderQuickTimers();
      case 'timetable':
        return renderTimetable();
      case 'intervals':
        return renderIntervals();
      case 'sounds':
        return renderSounds();
      case 'notifications':
        return renderNotifications();
      case 'preferences':
        return renderPreferences();
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-700">
      <aside className="hidden w-72 border-r border-slate-200 bg-white/80 p-6 lg:block">
        <p className="text-xs uppercase tracking-widest text-slate-400">{t('settings.navigator')}</p>
        <div className="mt-4 space-y-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id as typeof activeNav)}
                className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                  isActive ? 'border-primary-200 bg-primary-50 text-primary-700' : 'border-transparent hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Icon size={16} />
                  {item.label}
                </div>
                <p className="mt-1 text-xs text-slate-500">{item.description}</p>
              </button>
            );
          })}
        </div>
      </aside>
      <div className="flex-1">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 px-6 py-4 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-400">WebClock</p>
              <h1 className="text-2xl font-semibold text-slate-800">{t('app.tagline')}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <LanguageSwitcher />
              <ThemeToggle />
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-primary-300 px-3 py-1 text-sm font-medium text-primary-600"
                onClick={() => uploaderRef.current?.click()}
              >
                <Upload size={14} />
                {t('settings.sounds')}
              </button>
            </div>
          </div>
          <input ref={uploaderRef} type="file" accept="audio/*" className="hidden" onChange={handleSoundUpload} />
        </header>
        <main className="space-y-6 px-6 py-8">
          <div className="grid gap-3 lg:hidden">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id as typeof activeNav)}
                className={`rounded-2xl border px-4 py-3 text-left text-sm ${
                  activeNav === item.id ? 'border-primary-200 bg-primary-50 text-primary-700' : 'border-slate-200'
                }`}
              >
                <div className="font-semibold">{item.label}</div>
                <p className="text-xs text-slate-500">{item.description}</p>
              </button>
            ))}
          </div>
          {renderActiveSection()}
        </main>
      </div>
    </div>
  );
};

export default SettingsApp;


