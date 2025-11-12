import type {
  IntervalPlan,
  PreferencesState,
  QuickTimerTemplate,
  SoundProfile,
  TimetableSlot,
  TimetableTemplate,
} from '../types';

export const STORAGE_KEY = 'webclock-state';

export const DEFAULT_SOUNDS: SoundProfile[] = [
  {
    id: 'chime',
    label: 'Chime',
    type: 'builtin',
    description: 'Soft single bell',
  },
  {
    id: 'bell',
    label: 'Bell',
    type: 'builtin',
    description: 'Classic school bell',
  },
  {
    id: 'exercise',
    label: 'Exercise',
    type: 'builtin',
    description: 'Upbeat routine cue',
  },
];

export const DEFAULT_PREFERENCES: PreferencesState = {
  language: 'system',
  theme: 'system',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC',
  defaultLeadMinutes: 5,
  notificationsEnabled: true,
  volume: 0.8,
};

export const SAMPLE_TIMETABLE: TimetableSlot[] = [
  {
    id: 'slot-1',
    label: 'Morning Reading',
    startTime: '08:00',
    endTime: '08:45',
    weekdays: [1, 2, 3, 4, 5],
    leadMinutes: 5,
    soundId: 'chime',
    category: 'class',
  },
  {
    id: 'slot-2',
    label: 'Exercises',
    startTime: '09:40',
    endTime: '09:55',
    weekdays: [1, 2, 3, 4, 5],
    leadMinutes: 0,
    soundId: 'exercise',
    category: 'activity',
  },
];

export const SAMPLE_INTERVALS: IntervalPlan[] = [
  {
    id: 'interval-1',
    label: '40/10 Cycle',
    workMinutes: 40,
    breakMinutes: 10,
    startTime: '08:00',
    endTime: '20:00',
    weekdays: [1, 2, 3, 4, 5],
    soundFocusId: 'bell',
    soundBreakId: 'chime',
    enabled: true,
    windows: [
      {
        id: 'window-am',
        label: 'Morning',
        startTime: '08:00',
        endTime: '12:00',
      },
      {
        id: 'window-pm',
        label: 'Afternoon',
        startTime: '13:00',
        endTime: '17:00',
      },
    ],
  },
];

export const DEFAULT_QUICK_TEMPLATES: QuickTimerTemplate[] = [
  {
    id: 'template-focus',
    label: 'Focus 25',
    durationMinutes: 25,
    soundId: 'chime',
    repeat: false,
    builtIn: true,
  },
  {
    id: 'template-short-break',
    label: 'Break 5',
    durationMinutes: 5,
    soundId: 'bell',
    repeat: false,
    builtIn: true,
  },
  {
    id: 'template-long-break',
    label: 'Break 15',
    durationMinutes: 15,
    soundId: 'exercise',
    repeat: false,
    builtIn: true,
  },
];

export const DEFAULT_TIMETABLE_TEMPLATES: TimetableTemplate[] = [
  {
    id: 'template-school',
    name: 'Standard School Day',
    slots: SAMPLE_TIMETABLE,
    builtIn: true,
  },
];
