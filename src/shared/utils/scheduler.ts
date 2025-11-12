import { addMinutes } from 'date-fns';
import type { ReminderStoreState } from '../types';
import { getNextWeekdayOccurrence, nextIntervalTick, parseTimeToDate } from './time';

export type ReminderEvent = {
  id: string;
  label: string;
  triggerAt: number;
  type: 'countdown' | 'timetable' | 'interval';
  soundId: string;
  lead?: boolean;
  metadata?: Record<string, unknown>;
};

export const calculateUpcomingEvents = (state: ReminderStoreState, limit = 6): ReminderEvent[] => {
  const events: ReminderEvent[] = [];
  const now = new Date();

  state.countdowns.forEach((timer) => {
    if (timer.running && timer.nextTrigger) {
      events.push({
        id: timer.id,
        label: timer.label,
        triggerAt: timer.nextTrigger,
        type: 'countdown',
        soundId: timer.soundId,
      });
    }
  });

  state.timetable.forEach((slot) => {
    const nextStart = getNextWeekdayOccurrence(slot.weekdays, slot.startTime, now);
    events.push({
      id: `${slot.id}-start`,
      label: slot.label,
      triggerAt: nextStart.getTime(),
      type: 'timetable',
      soundId: slot.soundId,
    });
    if (slot.leadMinutes > 0) {
      events.push({
        id: `${slot.id}-lead`,
        label: `${slot.label} (−${slot.leadMinutes}m)`,
        triggerAt: addMinutes(nextStart, -slot.leadMinutes).getTime(),
        type: 'timetable',
        soundId: slot.soundId,
        lead: true,
      });
    }
  });

  state.intervals
    .filter((plan) => plan.enabled)
    .forEach((plan) => {
      const cycle = plan.workMinutes + plan.breakMinutes;
      const windows = plan.windows?.length
        ? plan.windows
        : [{ id: `${plan.id}-default`, label: 'Default', startTime: plan.startTime, endTime: plan.endTime }];
      windows.forEach((window) => {
        const nextTick = nextIntervalTick(window.startTime, window.endTime, cycle, now);
        const windowLabel = plan.windows?.length ? ` (${window.label})` : '';
        events.push({
          id: `${plan.id}-${window.id}-focus`,
          label: `${plan.label}${windowLabel} focus`,
          triggerAt: nextTick.getTime(),
          type: 'interval',
          soundId: plan.soundFocusId,
          metadata: { windowId: window.id, windowLabel: window.label },
        });
        events.push({
          id: `${plan.id}-${window.id}-break`,
          label: `${plan.label}${windowLabel} break`,
          triggerAt: addMinutes(parseTimeToDate(window.startTime, nextTick), plan.workMinutes).getTime(),
          type: 'interval',
          soundId: plan.soundBreakId,
          metadata: { windowId: window.id, windowLabel: window.label },
        });
      });
    });

  return events
    .filter((event) => event.triggerAt > now.getTime())
    .sort((a, b) => a.triggerAt - b.triggerAt)
    .slice(0, limit);
};
