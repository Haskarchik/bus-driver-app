import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

/** AsyncStorage on native, localStorage on web — both survive app restarts. */
export const persistStorage = createJSONStorage(() => AsyncStorage);

export const STORAGE_KEYS = {
  auth: '49x.auth',
  settings: '49x.settings',
  assignments: '49x.assignments',
} as const;
