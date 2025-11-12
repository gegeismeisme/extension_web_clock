import { DEFAULT_PREFERENCES, DEFAULT_QUICK_TEMPLATES, DEFAULT_SOUNDS, SAMPLE_INTERVALS, SAMPLE_TIMETABLE } from './defaults';
import type { ReminderStoreState } from '../types';

export const createInitialState = (): ReminderStoreState => ({
  countdowns: [],
  timetable: SAMPLE_TIMETABLE,
  intervals: SAMPLE_INTERVALS,
  sounds: DEFAULT_SOUNDS,
  quickTemplates: DEFAULT_QUICK_TEMPLATES,
  preferences: DEFAULT_PREFERENCES,
  hasHydrated: false,
});
