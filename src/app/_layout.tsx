import {
  RobotoCondensed_300Light,
  RobotoCondensed_400Regular,
  RobotoCondensed_700Bold,
  useFonts,
} from '@expo-google-fonts/roboto-condensed';
import { Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '@/i18n';
import { AppShell } from '@/components/AppShell';
import { AppText, ToastHost } from '@/components/ui';
import { PushBannerHost } from '@/features/notifications/PushBannerHost';
import { useNotificationRouter } from '@/features/notifications/useNotificationRouter';
import { useStoresHydrated } from '@/store/useStoresHydrated';
import { ResponsiveProvider, spacing, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function AppContent({ ready }: { ready: boolean }) {
  useNotificationRouter(ready);
  const { colors } = useTheme();

  if (!ready) {
    return (
      <View style={[styles.splash, { backgroundColor: colors.screen }]}>
        <AppText variant="display" color="textPrimary">
          49x
        </AppText>
        <ActivityIndicator color={colors.lime} size="small" />
      </View>
    );
  }

  return (
    <>
      <Slot />
      <PushBannerHost />
      <ToastHost />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    RobotoCondensed_300Light,
    RobotoCondensed_400Regular,
    RobotoCondensed_700Bold,
  });
  const hydrated = useStoresHydrated();
  const { isDark } = useTheme();
  const ready = (fontsLoaded || Boolean(fontError)) && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  return (
    <SafeAreaProvider>
      <ResponsiveProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <AppShell>
          <AppContent ready={ready} />
        </AppShell>
      </ResponsiveProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
});
