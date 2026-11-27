import type { TFunction } from 'i18next';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Assignment, ChangeKind } from '@/domain/types';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';

export interface AssignmentPushPayload {
  assignmentId: string;
  kind: ChangeKind;
  title: string;
  body: string;
  delaySeconds?: number;
}

const CHANNEL_ID = 'dispatch-alerts';
let configured = false;
let webOpenHandler: ((assignmentId: string) => void) | null = null;
const scheduledTimers = new Set<ReturnType<typeof setTimeout>>();

export function registerNotificationOpenHandler(fn: ((assignmentId: string) => void) | null) {
  webOpenHandler = fn;
}

/** Configures native foreground push handling and Android high-priority channel once. */
export async function configureLocalNotifications(): Promise<void> {
  if (configured || Platform.OS === 'web') return;
  configured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Dispatch Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 150, 250],
      lightColor: '#B5F232',
    }).catch(() => {});
  }
}

export type PermissionResult = 'granted' | 'denied' | 'unsupported';

export async function requestPushPermission(): Promise<PermissionResult> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    if (window.Notification.permission === 'granted') return 'granted';
    if (window.Notification.permission === 'denied') return 'denied';
    try {
      const res = await window.Notification.requestPermission();
      return res === 'granted' ? 'granted' : 'denied';
    } catch {
      return 'unsupported';
    }
  }

  try {
    await configureLocalNotifications();
    const existing = await Notifications.getPermissionsAsync();
    if (existing.status === 'granted') return 'granted';
    const asked = await Notifications.requestPermissionsAsync();
    return asked.status === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}

export function buildPushCopy(assignment: Assignment, t: TFunction): { title: string; body: string } {
  const kind = assignment.pendingChange?.kind ?? 'updated';
  const id = assignment.id.toUpperCase();
  const title =
    kind === 'added'
      ? t('push.titleAdded', { client: assignment.client })
      : kind === 'cancelled'
        ? t('push.titleCancelled', { id })
        : t('push.titleUpdated', { id });

  const body = assignment.pendingChange?.reason || assignment.client;
  return { title, body };
}

function fireWebNotification(payload: AssignmentPushPayload) {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !('Notification' in window)) return;
  if (window.Notification.permission !== 'granted') return;
  try {
    const n = new window.Notification(payload.title, { body: payload.body });
    n.onclick = () => {
      window.focus?.();
      webOpenHandler?.(payload.assignmentId);
      n.close();
    };
  } catch {
    // Ignore browser notification restrictions; the in-app banner still fires.
  }
}

/**
 * Triggers a local push notification (no server required):
 * - Native iOS/Android: schedules a real OS notification via `expo-notifications`
 * - Web: fires Browser Notification API when permitted
 * - All platforms: shows an interactive slide-down PushBanner that deep-links on tap
 */
export async function sendAssignmentPush(payload: AssignmentPushPayload): Promise<void> {
  if (!useSettingsStore.getState().notificationsEnabled) return;

  const delay = payload.delaySeconds && payload.delaySeconds > 0 ? payload.delaySeconds : 0;

  if (Platform.OS !== 'web') {
    try {
      await configureLocalNotifications();
      const perm = await Notifications.getPermissionsAsync();
      if (perm.status !== 'granted') await Notifications.requestPermissionsAsync();
      await Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          sound: true,
          data: { assignmentId: payload.assignmentId, kind: payload.kind },
        },
        trigger: delay
          ? { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: delay }
          : null,
      });
    } catch {
      // Fallback gracefully to the in-app push banner below.
    }
  }

  const showInteractive = () => {
    useUiStore.getState().showPushBanner({
      assignmentId: payload.assignmentId,
      kind: payload.kind,
      title: payload.title,
      body: payload.body,
    });
    fireWebNotification(payload);
  };

  if (delay > 0) {
    const timer = setTimeout(() => {
      scheduledTimers.delete(timer);
      showInteractive();
    }, delay * 1000);
    scheduledTimers.add(timer);
  } else {
    showInteractive();
  }
}

export function clearScheduledPushes() {
  scheduledTimers.forEach((t) => clearTimeout(t));
  scheduledTimers.clear();
}
