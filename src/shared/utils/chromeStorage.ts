import type { StateStorage } from 'zustand/middleware';

const getStorageArea = (): chrome.storage.StorageArea | undefined => {
  if (typeof chrome === 'undefined' || !chrome?.storage) return undefined;
  return chrome.storage.sync ?? chrome.storage.local;
};

const storageArea = getStorageArea();

const withPromise = <T>(executor: (resolve: (value: T) => void) => void) =>
  new Promise<T>((resolve) => executor(resolve));

export const chromeStateStorage: StateStorage = {
  getItem: async (name) => {
    if (!storageArea) {
      return globalThis?.localStorage?.getItem(name) ?? null;
    }

    return withPromise<string | null>((resolve) => {
      storageArea.get([name], (result) => {
        resolve(result?.[name] ?? null);
      });
    });
  },
  setItem: async (name, value) => {
    if (!storageArea) {
      globalThis?.localStorage?.setItem(name, value);
      return;
    }

    await new Promise<void>((resolve) => {
      storageArea.set({ [name]: value }, () => resolve());
    });
  },
  removeItem: async (name) => {
    if (!storageArea) {
      globalThis?.localStorage?.removeItem(name);
      return;
    }

    await new Promise<void>((resolve) => {
      storageArea.remove([name], () => resolve());
    });
  },
};
