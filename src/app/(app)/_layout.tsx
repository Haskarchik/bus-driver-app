import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme';

export default function ProtectedAppLayout() {
  const session = useAuthStore((s) => s.session);
  const { colors } = useTheme();
  if (!session) return <Redirect href="/login" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.screen },
        animation: 'slide_from_right',
      }}
    />
  );
}
