declare const process: {
  env: Record<string, string | undefined>;
};
process.env.TZ = 'UTC';

import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { useReminderStore } from '../reminderStore';
import { createInitialState } from '../initialState';

const mockSendMessage = vi.fn(() => Promise.resolve(true));

const setupChromeMock = () => {
  (globalThis as unknown as { chrome?: { runtime: { sendMessage: typeof mockSendMessage } } }).chrome = {
    runtime: {
      sendMessage: mockSendMessage,
    },
  };
};

const resetStore = () => {
  const initial = createInitialState();
  useReminderStore.setState((state) => Object.assign(state, initial));
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2025-01-06T07:00:00Z'));
  setupChromeMock();
  resetStore();
});

afterEach(() => {
  vi.useRealTimers();
  mockSendMessage.mockReset();
});

describe('useReminderStore countdown lifecycle', () => {
  it('adds and starts a countdown, scheduling background sync', () => {
    const store = useReminderStore.getState();
    const id = store.addCountdown({ label: 'Focus', durationMinutes: 15, repeat: false, soundId: 'chime' });
    const added = useReminderStore.getState().countdowns[0];
    expect(added).toMatchObject({ id, label: 'Focus', running: false });
    expect(mockSendMessage).toHaveBeenCalledWith({ type: 'reminders:sync' });

    store.startCountdown(id);
    const runningTimer = useReminderStore.getState().countdowns.find((timer) => timer.id === id);
    expect(runningTimer?.running).toBe(true);
    expect(runningTimer?.nextTrigger).toBe(Date.now() + 15 * 60_000);
  });

  it('stops and snoozes countdowns, clearing and rescheduling triggers', () => {
    const store = useReminderStore.getState();
    const id = store.addCountdown({ label: 'Break', durationMinutes: 5, repeat: false, soundId: 'bell' });
    store.startCountdown(id);

    store.stopCountdown(id);
    let timer = useReminderStore.getState().countdowns.find((c) => c.id === id);
    expect(timer?.running).toBe(false);
    expect(timer?.nextTrigger).toBeUndefined();

    store.snoozeCountdown(id, 3);
    timer = useReminderStore.getState().countdowns.find((c) => c.id === id);
    expect(timer?.running).toBe(true);
    expect(timer?.nextTrigger).toBe(Date.now() + 3 * 60_000);
  });
});

describe('useReminderStore templates', () => {
  it('saves quick templates and respects built-in protection on removal', () => {
    const store = useReminderStore.getState();
    const builtInId = store.quickTemplates.find((tpl) => tpl.builtIn)?.id!;
    store.removeQuickTemplate(builtInId);
    expect(useReminderStore.getState().quickTemplates.some((tpl) => tpl.id === builtInId)).toBe(true);

    store.saveQuickTemplate({ label: 'Custom 45', durationMinutes: 45, repeat: true, soundId: 'exercise' });
    const saved = useReminderStore.getState().quickTemplates.find((tpl) => tpl.label === 'Custom 45');
    expect(saved).toMatchObject({ repeat: true, builtIn: false });

    store.removeQuickTemplate(saved!.id);
    expect(useReminderStore.getState().quickTemplates.find((tpl) => tpl.id === saved!.id)).toBeUndefined();
  });
});
