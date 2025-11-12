export type LanguageCode = 'en' | 'zh';

export type ThemeMode = 'system' | 'light' | 'dark' | 'contrast';

export type BadgeMode = 'off' | 'next' | 'count';

export interface SoundProfile {
  id: string;
  label: string;
  type: 'builtin' | 'custom';
  description?: string;
  dataUrl?: string;
  tags?: string[];
}

export interface CountdownTimer {
  id: string;
  label: string;
  durationMinutes: number;
  soundId: string;
  repeat: boolean;
  running: boolean;
  nextTrigger?: number;
  createdAt: number;
}

export interface TimetableSlot {
  id: string;
  label: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  weekdays: number[]; // 0-6
  leadMinutes: number;
  soundId: string;
  category: 'class' | 'break' | 'activity';
}

export interface TimetableTemplate {
  id: string;
  name: string;
  slots: TimetableSlot[];
  builtIn?: boolean;
}

export interface IntervalWindow {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
}

export interface IntervalPlan {
  id: string;
  label: string;
  workMinutes: number;
  breakMinutes: number;
  startTime: string;
  endTime: string;
  weekdays: number[];
  soundFocusId: string;
  soundBreakId: string;
  enabled: boolean;
  windows?: IntervalWindow[];
}

export interface QuickTimerTemplate {
  id: string;
  label: string;
  durationMinutes: number;
  soundId: string;
  repeat: boolean;
  builtIn?: boolean;
}

export interface PreferencesState {
  language: LanguageCode | 'system';
  theme: ThemeMode;
  timezone: string;
  defaultLeadMinutes: number;
  notificationsEnabled: boolean;
  volume: number;
  defaultSounds: {
    quick: string;
    timetable: string;
    intervalFocus: string;
    intervalBreak: string;
  };
  vibrationEnabled: boolean;
  badgeMode: BadgeMode;
}

export interface ReminderStoreState {
  countdowns: CountdownTimer[];
  timetable: TimetableSlot[];
  intervals: IntervalPlan[];
  sounds: SoundProfile[];
  quickTemplates: QuickTimerTemplate[];
  timetableTemplates: TimetableTemplate[];
  preferences: PreferencesState;
  hasHydrated: boolean;
}

export interface NotificationLogEntry {
  id: string;
  label: string;
  triggerAt: number;
  firedAt: number;
  type: 'countdown' | 'timetable' | 'interval';
  soundId: string;
  lead?: boolean;
}
