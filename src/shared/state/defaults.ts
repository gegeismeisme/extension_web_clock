import type { IntervalPlan, PreferencesState, SoundProfile, TimetableSlot } from '../types';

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
  },
];
