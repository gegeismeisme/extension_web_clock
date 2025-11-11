import { useEffect, useState } from 'react';
import { useReminderStore } from '../state/reminderStore';

export const useStoreHydration = () => {
  const hasHydrated = useReminderStore((state) => state.hasHydrated);
  const [ready, setReady] = useState(hasHydrated);

  useEffect(() => {
    if (hasHydrated) {
      setReady(true);
    }
  }, [hasHydrated]);

  return ready;
};
