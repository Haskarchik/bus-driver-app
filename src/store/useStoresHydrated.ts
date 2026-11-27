import { useEffect, useState } from 'react';
import { useAssignmentsStore } from './assignmentsStore';
import { useAuthStore } from './authStore';
import { useSettingsStore } from './settingsStore';

const stores = [useAuthStore, useSettingsStore, useAssignmentsStore];

const allHydrated = () => stores.every((s) => s.persist.hasHydrated());

/** True once every persisted store has been restored from storage. */
export function useStoresHydrated(): boolean {
  const [hydrated, setHydrated] = useState(allHydrated);
  useEffect(() => {
    if (hydrated) return;
    const unsubs = stores.map((s) => s.persist.onFinishHydration(() => setHydrated(allHydrated())));
    setHydrated(allHydrated());
    return () => unsubs.forEach((u) => u());
  }, [hydrated]);
  return hydrated;
}
