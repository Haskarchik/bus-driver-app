import { create } from 'zustand';
import type { ChangeKind } from '@/domain/types';

export type ToastTone = 'default' | 'success';

export interface Toast {
  id: number;
  message: string;
  /** Bold fragment appended to the message (e.g. the new status). */
  emphasis?: string;
  tone: ToastTone;
  action?: { label: string; onPress: () => void };
}

export interface PushBanner {
  id: number;
  assignmentId: string;
  kind: ChangeKind;
  title: string;
  body: string;
}

interface UiState {
  toast: Toast | null;
  pushBanner: PushBanner | null;
  showToast: (toast: Omit<Toast, 'id' | 'tone'> & { tone?: ToastTone }) => void;
  hideToast: (id?: number) => void;
  showPushBanner: (banner: Omit<PushBanner, 'id'>) => void;
  hidePushBanner: (id?: number) => void;
}

/** Ephemeral UI state (never persisted). */
export const useUiStore = create<UiState>()((set, get) => ({
  toast: null,
  pushBanner: null,
  showToast: (toast) => set({ toast: { tone: 'default', ...toast, id: Date.now() } }),
  hideToast: (id) => {
    if (id === undefined || get().toast?.id === id) set({ toast: null });
  },
  showPushBanner: (banner) => set({ pushBanner: { ...banner, id: Date.now() } }),
  hidePushBanner: (id) => {
    if (id === undefined || get().pushBanner?.id === id) set({ pushBanner: null });
  },
}));
