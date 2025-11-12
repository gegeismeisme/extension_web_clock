import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { DEFAULT_PREFERENCES, DEFAULT_SOUNDS, STORAGE_KEY } from './defaults';
import type {
  CountdownTimer,
  IntervalPlan,
  PreferencesState,
  QuickTimerTemplate,
  ReminderStoreState,
  SoundProfile,
  TimetableSlot,
  TimetableTemplate,
} from '../types';
import { chromeStateStorage } from '../utils/chromeStorage';
import { generateId } from '../utils/id';
import { createInitialState } from './initialState';

type ReminderStoreActions = {
  addCountdown: (payload: { label: string; durationMinutes: number; soundId: string; repeat: boolean }) => string;
  startCountdown: (id: string) => void;
  stopCountdown: (id: string) => void;
  snoozeCountdown: (id: string, minutes: number) => void;
  removeCountdown: (id: string) => void;
  upsertTimetableSlot: (slot: Partial<TimetableSlot> & { id?: string }) => void;
  removeTimetableSlot: (id: string) => void;
  replaceTimetable: (slots: TimetableSlot[]) => void;
  clearTimetable: () => void;
  upsertIntervalPlan: (plan: Partial<IntervalPlan> & { id?: string }) => void;
  toggleInterval: (id: string, enabled: boolean) => void;
  removeInterval: (id: string) => void;
  upsertSound: (sound: Omit<SoundProfile, 'id'> & { id?: string }) => void;
  removeSound: (id: string) => void;
  saveQuickTemplate: (template: Omit<QuickTimerTemplate, 'id' | 'builtIn'> & { id?: string }) => void;
  removeQuickTemplate: (id: string) => void;
  saveTimetableTemplate: (template: Omit<TimetableTemplate, 'id' | 'builtIn'> & { id?: string }) => void;
  applyTimetableTemplate: (id: string) => void;
  removeTimetableTemplate: (id: string) => void;
  updatePreferences: (prefs: Partial<PreferencesState>) => void;
  markHydrated: () => void;
};

const initialState = createInitialState();

const notifyBackground = () => {
  if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) return;
  chrome.runtime.sendMessage({ type: 'reminders:sync' }).catch(() => {});
};

export const useReminderStore = create<ReminderStoreState & ReminderStoreActions>()(
  persist(
    immer((set, get) => ({
      ...initialState,
      addCountdown: ({ label, durationMinutes, soundId, repeat }) => {
        const countdown: CountdownTimer = {
          id: generateId('cd'),
          label,
          durationMinutes,
          soundId,
          repeat,
          running: false,
          createdAt: Date.now(),
        };
        set((state) => {
          state.countdowns.unshift(countdown);
        });
        notifyBackground();
        return countdown.id;
      },
      startCountdown: (id) => {
        set((state) => {
          const timer = state.countdowns.find((c) => c.id === id);
          if (timer) {
            timer.running = true;
            timer.nextTrigger = Date.now() + timer.durationMinutes * 60_000;
          }
        });
        notifyBackground();
      },
      stopCountdown: (id) => {
        set((state) => {
          const timer = state.countdowns.find((c) => c.id === id);
          if (timer) {
            timer.running = false;
            timer.nextTrigger = undefined;
          }
        });
        notifyBackground();
      },
      snoozeCountdown: (id, minutes) => {
        set((state) => {
          const timer = state.countdowns.find((c) => c.id === id);
          if (timer) {
            timer.running = true;
            timer.nextTrigger = Date.now() + minutes * 60_000;
          }
        });
        notifyBackground();
      },
      removeCountdown: (id) => {
        set((state) => {
          state.countdowns = state.countdowns.filter((c) => c.id !== id);
        });
        notifyBackground();
      },
      upsertTimetableSlot: (input) => {
        set((state) => {
          if (input.id) {
            const existing = state.timetable.find((slot) => slot.id === input.id);
            if (existing) {
              Object.assign(existing, input);
              return;
            }
          }
          const slot: TimetableSlot = {
            id: input.id ?? generateId('slot'),
            label: input.label ?? 'Lesson',
            startTime: input.startTime ?? '08:00',
            endTime: input.endTime ?? '08:45',
            weekdays: input.weekdays ?? [1, 2, 3, 4, 5],
            leadMinutes: input.leadMinutes ?? get().preferences.defaultLeadMinutes,
            soundId: input.soundId ?? DEFAULT_SOUNDS[0].id,
            category: input.category ?? 'class',
          };
          state.timetable.push(slot);
        });
        notifyBackground();
      },
      removeTimetableSlot: (id) => {
        set((state) => {
          state.timetable = state.timetable.filter((slot) => slot.id !== id);
        });
        notifyBackground();
      },
      replaceTimetable: (slots) => {
        set((state) => {
          state.timetable = slots;
        });
        notifyBackground();
      },
      clearTimetable: () => {
        set((state) => {
          state.timetable = [];
        });
        notifyBackground();
      },
      upsertIntervalPlan: (input) => {
        set((state) => {
          if (input.id) {
            const existing = state.intervals.find((plan) => plan.id === input.id);
            if (existing) {
              Object.assign(existing, input);
              return;
            }
          }
          const plan: IntervalPlan = {
            id: input.id ?? generateId('interval'),
            label: input.label ?? '40/10',
            workMinutes: input.workMinutes ?? 40,
            breakMinutes: input.breakMinutes ?? 10,
            startTime: input.startTime ?? '08:00',
            endTime: input.endTime ?? '20:00',
            weekdays: input.weekdays ?? [1, 2, 3, 4, 5],
            soundFocusId: input.soundFocusId ?? DEFAULT_SOUNDS[1].id,
            soundBreakId: input.soundBreakId ?? DEFAULT_SOUNDS[0].id,
            enabled: input.enabled ?? true,
            windows: input.windows,
          };
          state.intervals.push(plan);
        });
        notifyBackground();
      },
      toggleInterval: (id, enabled) => {
        set((state) => {
          const plan = state.intervals.find((item) => item.id === id);
          if (plan) plan.enabled = enabled;
        });
        notifyBackground();
      },
      removeInterval: (id) => {
        set((state) => {
          state.intervals = state.intervals.filter((plan) => plan.id !== id);
        });
        notifyBackground();
      },
      upsertSound: (sound) => {
        set((state) => {
          if (sound.id) {
            const existing = state.sounds.find((s) => s.id === sound.id);
            if (existing) {
              Object.assign(existing, sound);
              return;
            }
          }
          const profile: SoundProfile = {
            id: sound.id ?? generateId('sound'),
            label: sound.label,
            type: sound.type,
            description: sound.description,
            dataUrl: sound.dataUrl,
            tags: sound.tags,
          };
          state.sounds.push(profile);
        });
        notifyBackground();
      },
      removeSound: (id) => {
        set((state) => {
          state.sounds = state.sounds.filter((sound) => sound.id !== id);
        });
        notifyBackground();
      },
      saveQuickTemplate: (template) => {
        set((state) => {
          if (template.id) {
            const existing = state.quickTemplates.find((t) => t.id === template.id);
            if (existing) {
              Object.assign(existing, template);
              return;
            }
          }
          const newTemplate: QuickTimerTemplate = {
            id: template.id ?? generateId('qt'),
            label: template.label,
            durationMinutes: template.durationMinutes,
            soundId: template.soundId,
            repeat: template.repeat,
            builtIn: false,
          };
          state.quickTemplates.push(newTemplate);
        });
      },
      removeQuickTemplate: (id) => {
        set((state) => {
          state.quickTemplates = state.quickTemplates.filter((template) => template.id !== id || template.builtIn);
        });
      },
      saveTimetableTemplate: (template) => {
        set((state) => {
          if (template.id) {
            const existing = state.timetableTemplates.find((t) => t.id === template.id);
            if (existing) {
              Object.assign(existing, template);
              return;
            }
          }
          const newTemplate: TimetableTemplate = {
            id: template.id ?? generateId('tt'),
            name: template.name,
            slots: template.slots,
            builtIn: false,
          };
          state.timetableTemplates.push(newTemplate);
        });
      },
      applyTimetableTemplate: (id) => {
        set((state) => {
          const template = state.timetableTemplates.find((t) => t.id === id);
          if (!template) return;
          state.timetable = template.slots.map((slot) => ({
            ...slot,
            id: generateId('slot'),
          }));
        });
        notifyBackground();
      },
      removeTimetableTemplate: (id) => {
        set((state) => {
          state.timetableTemplates = state.timetableTemplates.filter((template) => template.id !== id || template.builtIn);
        });
      },
      updatePreferences: (prefs) => {
        set((state) => {
          state.preferences = { ...state.preferences, ...prefs };
        });
        notifyBackground();
      },
      markHydrated: () => {
        set((state) => {
          state.hasHydrated = true;
        });
      },
    })),
    {
      name: STORAGE_KEY,
      version: 3,
      storage: createJSONStorage(() => chromeStateStorage),
      partialize: (state) => ({
        countdowns: state.countdowns,
        timetable: state.timetable,
        intervals: state.intervals,
        sounds: state.sounds,
        quickTemplates: state.quickTemplates,
        timetableTemplates: state.timetableTemplates,
        preferences: state.preferences,
      }),
      migrate: (persistedState: unknown, version) => {
        if (!persistedState) return persistedState;
        const state = persistedState as Partial<ReminderStoreState>;
        const preferences = { ...DEFAULT_PREFERENCES, ...state.preferences };
        if (version < 2) {
          preferences.defaultSounds = state.preferences?.defaultSounds ?? DEFAULT_PREFERENCES.defaultSounds;
        }
        if (version < 3) {
          preferences.vibrationEnabled = state.preferences?.vibrationEnabled ?? DEFAULT_PREFERENCES.vibrationEnabled;
          preferences.badgeMode = state.preferences?.badgeMode ?? DEFAULT_PREFERENCES.badgeMode;
        }
        return {
          ...state,
          preferences,
        };
      },
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error('Failed to hydrate WebClock store', error);
        }
        state?.markHydrated();
      },
    },
  ),
);
