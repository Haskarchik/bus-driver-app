import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { Platform } from 'react-native';
import { useAuthStore } from '@/store/authStore';
import { configureLocalNotifications, registerNotificationOpenHandler } from './localPush';

/**
 * Listens for taps on native OS local notifications (warm & cold start)
 * and browser Web Notifications, routing directly to `/assignment/[id]`.
 */
export function useNotificationRouter(ready: boolean) {
  const router = useRouter();
  const session = useAuthStore((s) => s.session);

  const openAssignment = useCallback(
    (assignmentId: string) => {
      if (!assignmentId) return;
      if (!useAuthStore.getState().session) {
        router.replace('/login');
        return;
      }
      router.push({ pathname: '/assignment/[id]', params: { id: assignmentId } });
    },
    [router],
  );

  useEffect(() => {
    registerNotificationOpenHandler(openAssignment);
    return () => registerNotificationOpenHandler(null);
  }, [openAssignment]);

  useEffect(() => {
    if (!ready || Platform.OS === 'web') return;

    configureLocalNotifications();

    const extractId = (response: Notifications.NotificationResponse | null): string | null => {
      const data = response?.notification.request.content.data as { assignmentId?: unknown } | undefined;
      return typeof data?.assignmentId === 'string' ? data.assignmentId : null;
    };

    // Cold-start tap handling
    Notifications.getLastNotificationResponseAsync()
      .then((res) => {
        const id = extractId(res);
        if (id && session) openAssignment(id);
      })
      .catch(() => {});

    // Warm/background tap handling
    const sub = Notifications.addNotificationResponseReceivedListener((res) => {
      const id = extractId(res);
      if (id) openAssignment(id);
    });

    return () => sub.remove();
  }, [openAssignment, ready, session]);
}
