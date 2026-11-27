import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n, { DEFAULT_LANGUAGE, type Language } from '@/i18n';
import { persistStorage, STORAGE_KEYS } from './storage';

export type StatusControlMode = 'tap' | 'slide';
export type ThemeMode = 'dark' | 'light';

interface SettingsState {
  language: Language;
  theme: ThemeMode;
  statusControl: StatusControlMode;
  notificationsEnabled: boolean;
  setLanguage: (language: Language) => void;
  setTheme: (theme: ThemeMode) => void;
  setStatusControl: (mode: StatusControlMode) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: DEFAULT_LANGUAGE,
      theme: 'dark',
      statusControl: 'tap',
      notificationsEnabled: true,
      setLanguage: (language) => {
        i18n.changeLanguage(language);
        set({ language });
      },
      setTheme: (theme) => set({ theme }),
      setStatusControl: (statusControl) => set({ statusControl }),
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: persistStorage,
      version: 3,
      migrate: (persisted) => {
        const s = (persisted ?? {}) as Partial<SettingsState>;
        return {
          language: s.language ?? DEFAULT_LANGUAGE,
          theme: s.theme ?? 'dark',
          statusControl: s.statusControl ?? 'tap',
          notificationsEnabled: s.notificationsEnabled ?? true,
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state) i18n.changeLanguage(state.language);
      },
    },
  ),
);
