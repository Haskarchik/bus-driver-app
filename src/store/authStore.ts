import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { verifyCredentials } from '@/features/auth/mockAuth';
import { persistStorage, STORAGE_KEYS } from './storage';
import { useAssignmentsStore } from './assignmentsStore';

interface Session {
  driverId: string;
  signedInAt: string;
}

interface AuthState {
  session: Session | null;
  signIn: (identifier: string, password: string) => Promise<boolean>;
  signOut: () => void;
}

const MOCK_LATENCY_MS = 450;

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      signIn: async (identifier, password) => {
        await new Promise((r) => setTimeout(r, MOCK_LATENCY_MS));
        const { driver } = useAssignmentsStore.getState();
        if (!verifyCredentials(driver, identifier, password)) return false;
        set({ session: { driverId: driver.id, signedInAt: new Date().toISOString() } });
        return true;
      },
      signOut: () => set({ session: null }),
    }),
    { name: STORAGE_KEYS.auth, storage: persistStorage, version: 1 },
  ),
);
