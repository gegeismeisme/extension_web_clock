import { ALARMS_STORAGE_KEY, NOTIFICATION_HISTORY_KEY, STORAGE_KEY } from '../shared/state/defaults';
import { createInitialState } from '../shared/state/initialState';
import type { NotificationLogEntry, ReminderStoreState, SoundProfile } from '../shared/types';
import { calculateUpcomingEvents } from '../shared/utils/scheduler';
import type { ReminderEvent } from '../shared/utils/scheduler';

const alarmCache = new Map<string, ReminderEvent>();
let cachedState: ReminderStoreState = createInitialState();

const getPersistedState = async (): Promise<ReminderStoreState> => {
  const result = await chrome.storage.sync.get([STORAGE_KEY]);
  const raw = result?.[STORAGE_KEY];
  if (!raw) {
    cachedState = createInitialState();
    return cachedState;
  }
  try {
    const parsed = JSON.parse(raw) as { state: ReminderStoreState };
    cachedState = { ...parsed.state, hasHydrated: true };
    return cachedState;
  } catch (error) {
    console.error('Failed to parse WebClock state', error);
    cachedState = createInitialState();
    return cachedState;
  }
};

const ensureOffscreen = async () => {
  if (!chrome.offscreen) return;
  const hasDocument = await chrome.offscreen.hasDocument?.();
  if (hasDocument) return;
  await chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: ['AUDIO_PLAYBACK'],
    justification: 'Play WebClock alarm audio',
  });
};

const triggerSoundPlayback = async (sound: SoundProfile) => {
  await ensureOffscreen();
  await chrome.runtime.sendMessage({
    type: 'audio:play',
    payload: {
      sound,
      volume: cachedState.preferences.volume,
    },
  });
};

const triggerVibration = async () => {
  await ensureOffscreen();
  await chrome.runtime.sendMessage({
    type: 'haptics:buzz',
    payload: { pattern: [0, 180, 80, 220] },
  });
};

const appendNotificationHistory = async (event: ReminderEvent) => {
  try {
    const stored = await chrome.storage.local.get([NOTIFICATION_HISTORY_KEY]);
    const existing = (stored?.[NOTIFICATION_HISTORY_KEY] as NotificationLogEntry[] | undefined) ?? [];
    const entry: NotificationLogEntry = {
      id: `${event.id}-${Date.now()}`,
      label: event.label,
      triggerAt: event.triggerAt,
      firedAt: Date.now(),
      type: event.type,
      soundId: event.soundId,
      lead: event.lead,
    };
    const next = [entry, ...existing].slice(0, 20);
    await chrome.storage.local.set({ [NOTIFICATION_HISTORY_KEY]: next });
  } catch (error) {
    console.error('Failed to append notification history', error);
  }
};

const updateBadge = async (state: ReminderStoreState, events: ReminderEvent[]) => {
  if (!chrome.action?.setBadgeText) return;
  const mode = state.preferences.badgeMode;
  if (mode === 'off') {
    await chrome.action.setBadgeText({ text: '' });
    return;
  }

  await chrome.action.setBadgeBackgroundColor({ color: '#2563eb' });

  if (!events.length) {
    await chrome.action.setBadgeText({ text: '' });
    return;
  }

  if (mode === 'count') {
    const count = events.length;
    const text = count <= 0 ? '' : count > 99 ? '99+' : `${count}`;
    await chrome.action.setBadgeText({ text });
    return;
  }

  const nextEvent = events[0];
  const minutesAway = Math.max(0, Math.round((nextEvent.triggerAt - Date.now()) / 60000));
  let text = '';
  if (minutesAway === 0) text = 'NOW';
  else if (minutesAway < 60) text = minutesAway.toString();
  else {
    const hours = Math.min(9, Math.floor(minutesAway / 60));
    text = `${hours}h`;
  }
  await chrome.action.setBadgeText({ text });
};

const playSound = async (event: ReminderEvent) => {
  const sound = cachedState.sounds.find((item) => item.id === event.soundId) ?? cachedState.sounds[0];
  if (!sound) return;
  await triggerSoundPlayback(sound);
};

const dispatchNotification = async (event: ReminderEvent) => {
  if (cachedState.preferences.notificationsEnabled) {
    await chrome.notifications.create(`${event.id}-${Date.now()}`, {
      type: 'basic',
      iconUrl: 'icon-128.png',
      title: event.label,
      message: new Date(event.triggerAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      requireInteraction: event.type !== 'countdown',
    });
    if (cachedState.preferences.vibrationEnabled) {
      await triggerVibration();
    }
  }
  await appendNotificationHistory(event);
};

const scheduleAlarms = async () => {
  const state = await getPersistedState();
  const events = calculateUpcomingEvents(state, 20);
  await chrome.alarms.clearAll();
  alarmCache.clear();
  events.forEach((event) => {
    if (event.triggerAt <= Date.now()) {
      return;
    }
    chrome.alarms.create(event.id, { when: event.triggerAt });
    alarmCache.set(event.id, event);
  });
  await chrome.storage.local.set({ [ALARMS_STORAGE_KEY]: events });
  await updateBadge(state, events);
};

const handleAlarm = async (alarmName: string) => {
  const event = alarmCache.get(alarmName);
  if (!event) {
    await scheduleAlarms();
    return;
  }
  await playSound(event);
  await dispatchNotification(event);
  alarmCache.delete(alarmName);
  await scheduleAlarms();
};

chrome.runtime.onInstalled.addListener(() => {
  scheduleAlarms();
});

chrome.runtime.onStartup.addListener(() => {
  scheduleAlarms();
});

const openSettingsPage = () => {
  if (chrome.runtime.openOptionsPage) {
    chrome.runtime.openOptionsPage();
  } else {
    chrome.tabs.create({ url: chrome.runtime.getURL('settings.html') });
  }
};

chrome.action.onClicked.addListener(() => {
  openSettingsPage();
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'reminders:sync') {
    scheduleAlarms().then(() => sendResponse(true));
    return true;
  }
  if (message?.type === 'sounds:preview') {
    const { sound } = message.payload as { sound: SoundProfile };
    getPersistedState()
      .then(() => triggerSoundPlayback(sound))
      .then(() => sendResponse(true))
      .catch((error) => {
        console.error('Failed to preview sound', error);
        sendResponse(false);
      });
    return true;
  }
  return undefined;
});

chrome.alarms.onAlarm.addListener((alarm) => {
  handleAlarm(alarm.name);
});
