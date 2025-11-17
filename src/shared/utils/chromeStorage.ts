import type { StateStorage } from 'zustand/middleware';

const resolveAreas = () => {
  if (typeof chrome === 'undefined' || !chrome?.storage) return { primary: undefined, fallback: undefined };
  return {
    primary: chrome.storage.sync,
    fallback: chrome.storage.local,
  };
};

const { primary, fallback } = resolveAreas();

const readFromArea = (
  area: chrome.storage.StorageArea | undefined,
  name: string,
): Promise<string | null | undefined> => {
  if (!area) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    area.get([name], (result) => {
      if (chrome.runtime?.lastError) {
        console.warn('WebClock: failed to read storage key', name, chrome.runtime.lastError);
        resolve(undefined);
        return;
      }
      resolve((result?.[name] as string | undefined) ?? null);
    });
  });
};

const writeToArea = async (area: chrome.storage.StorageArea | undefined, name: string, value: string) => {
  if (!area) return false;
  return new Promise<boolean>((resolve) => {
    area.set({ [name]: value }, () => {
      if (chrome.runtime?.lastError) {
        console.warn('WebClock: failed to persist storage key', name, chrome.runtime.lastError);
        resolve(false);
        return;
      }
      resolve(true);
    });
  });
};

const removeFromArea = async (area: chrome.storage.StorageArea | undefined, name: string) => {
  if (!area) return false;
  return new Promise<boolean>((resolve) => {
    area.remove([name], () => {
      if (chrome.runtime?.lastError) {
        console.warn('WebClock: failed to remove storage key', name, chrome.runtime.lastError);
        resolve(false);
        return;
      }
      resolve(true);
    });
  });
};

export const chromeStateStorage: StateStorage = {
  getItem: async (name) => {
    if (!primary && !fallback) {
      return globalThis?.localStorage?.getItem(name) ?? null;
    }
    const primaryValue = await readFromArea(primary, name);
    if (primaryValue !== undefined) {
      return primaryValue;
    }
    const fallbackValue = await readFromArea(fallback, name);
    if (fallbackValue !== undefined) {
      return fallbackValue;
    }
    return null;
  },
  setItem: async (name, value) => {
    if (!primary && !fallback) {
      globalThis?.localStorage?.setItem(name, value);
      return;
    }
    const wroteToPrimary = await writeToArea(primary, name, value);
    if (!wroteToPrimary) {
      await writeToArea(fallback, name, value);
    }
  },
  removeItem: async (name) => {
    if (!primary && !fallback) {
      globalThis?.localStorage?.removeItem(name);
      return;
    }
    await removeFromArea(primary, name);
    if (fallback && fallback !== primary) {
      await removeFromArea(fallback, name);
    }
  },
};
