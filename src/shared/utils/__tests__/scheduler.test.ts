declare const process: {
  env: Record<string, string | undefined>;
};
process.env.TZ = 'UTC';

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import type { ReminderStoreState } from '../../types';
import { DEFAULT_PREFERENCES, DEFAULT_SOUNDS } from '../../state/defaults';
import { calculateUpcomingEvents } from '../scheduler';
import { nextIntervalTick, parseTimeToDate } from '../time';

const baseState = (): ReminderStoreState => ({
  countdowns: [],
  timetable: [],
  intervals: [],
  sounds: DEFAULT_SOUNDS,
  quickTemplates: [],
  timetableTemplates: [],
  preferences: DEFAULT_PREFERENCES,
  hasHydrated: true,
});

describe('calculateUpcomingEvents', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-06T08:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('includes running countdowns and sorts them before later events', () => {
    const state = baseState();
    const trigger = Date.now() + 60_000;
    state.countdowns.push({
      id: 'cd-1',
      label: 'Focus Session',
      durationMinutes: 25,
      soundId: 'chime',
      repeat: false,
      running: true,
      nextTrigger: trigger,
      createdAt: Date.now(),
    });
    const events = calculateUpcomingEvents(state, 5);
    expect(events[0]).toMatchObject({ id: 'cd-1', triggerAt: trigger, type: 'countdown' });
  });

  it('creates timetable reminders with lead entries and future times', () => {
    const state = baseState();
    state.timetable.push({
      id: 'slot-1',
      label: 'Morning Reading',
      startTime: '09:15',
      endTime: '09:45',
      weekdays: [1], // Monday
      leadMinutes: 10,
      soundId: 'bell',
      category: 'class',
    });
    const events = calculateUpcomingEvents(state, 5);
    const ids = events.map((event) => event.id);
    expect(ids).toContain('slot-1-start');
    expect(ids).toContain('slot-1-lead');
    const startEvent = events.find((event) => event.id === 'slot-1-start');
    const leadEvent = events.find((event) => event.id === 'slot-1-lead');
    expect(startEvent?.triggerAt).toBeGreaterThan(Date.now());
    expect(leadEvent?.triggerAt).toBeLessThan(startEvent!.triggerAt);
    expect(leadEvent?.lead).toBe(true);
  });

  it('returns focus and break reminders for enabled intervals with windows', () => {
    const state = baseState();
    state.intervals.push({
      id: 'interval-1',
      label: '40/10 Cycle',
      workMinutes: 40,
      breakMinutes: 10,
      startTime: '08:00',
      endTime: '12:00',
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
      ],
    });
    const events = calculateUpcomingEvents(state, 5);
    const focusEvent = events.find((event) => event.id === 'interval-1-window-am-focus');
    const breakEvent = events.find((event) => event.id === 'interval-1-window-am-break');
    expect(focusEvent).toBeTruthy();
    expect(breakEvent).toBeTruthy();
    expect(focusEvent!.triggerAt).toBeLessThan(breakEvent!.triggerAt);
  });
});

describe('nextIntervalTick', () => {
  it('returns window start when current time is before window', () => {
    const now = new Date('2025-01-06T06:00:00Z');
    const result = nextIntervalTick('08:00', '10:00', 50, now);
    expect(result.getTime()).toBe(parseTimeToDate('08:00', now).getTime());
  });

  it('wraps to next day when current time is past window end', () => {
    const now = new Date('2025-01-06T22:00:00Z');
    const result = nextIntervalTick('08:00', '10:00', 30, now);
    expect(result.getUTCDate()).toBe(7);
  });

  it('rounds up to the next cycle while inside the window', () => {
    const now = new Date('2025-01-06T08:20:00Z');
    const result = nextIntervalTick('08:00', '10:00', 15, now);
    const expected = parseTimeToDate('08:00', now).getTime() + 30 * 60_000;
    expect(result.getTime()).toBe(expected);
  });
});
