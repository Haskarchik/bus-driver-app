import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import {
  AppText,
  ConfirmDialog,
  PressableScale,
  Screen,
  ScreenHeader,
  SegmentedControl,
  Switch,
} from '@/components/ui';
import { filterByTab, findActive } from '@/domain/schedule';
import { isActiveStatus } from '@/domain/statusMachine';
import { requestPushPermission } from '@/features/notifications/localPush';
import { DriverCard } from '@/features/profile/DriverCard';
import { StatTile } from '@/features/profile/StatTile';
import { LANGUAGE_LABELS, LANGUAGES, type Language } from '@/i18n';
import { selectVisibleAssignments, useAssignmentsStore } from '@/store/assignmentsStore';
import { useAuthStore } from '@/store/authStore';
import {
  useSettingsStore,
  type StatusControlMode,
  type ThemeMode,
} from '@/store/settingsStore';
import { radii, spacing, useResponsive, useTheme, useThemedStyles } from '@/theme';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { gutter } = useResponsive();
  const { colors } = useTheme();

  const styles = useThemedStyles((c) => ({
    scroll: { flexGrow: 1, paddingTop: spacing.sm, paddingBottom: spacing.xxxl, gap: spacing.lg },
    statsRow: { flexDirection: 'row', gap: spacing.md },
    prefs: { gap: spacing.md, marginTop: spacing.xs },
    sectionLabel: { letterSpacing: 1 },
    prefRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      flexWrap: 'wrap',
    },
    prefTitle: { flexShrink: 0 },
    inlineControl: { flex: 1, minWidth: 180, maxWidth: 230 },
    divider: { height: 1, backgroundColor: c.borderSubtle },
    notifRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
    notifText: { flex: 1, gap: 2 },
    prefBlock: { gap: spacing.sm },
    footer: { marginTop: 'auto', paddingTop: spacing.xl, gap: spacing.md },
    logoutBorder: { borderRadius: radii.pill, padding: 1.5 },
    logoutInner: {
      minHeight: 54,
      borderRadius: radii.pill,
      backgroundColor: c.surfaceDanger,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }));

  const driver = useAssignmentsStore((s) => s.driver);
  const assignments = useAssignmentsStore(selectVisibleAssignments);
  const signOut = useAuthStore((s) => s.signOut);

  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const statusControl = useSettingsStore((s) => s.statusControl);
  const setStatusControl = useSettingsStore((s) => s.setStatusControl);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);

  const toggleNotifications = (enabled: boolean) => {
    setNotificationsEnabled(enabled);
    if (enabled) requestPushPermission().catch(() => {});
  };

  const [logoutConfirm, setLogoutConfirm] = useState(false);

  const stats = useMemo(() => {
    const active = assignments.filter((a) => isActiveStatus(a.status)).length;
    const upcoming = filterByTab(assignments, 'upcoming').length;
    const completed = filterByTab(assignments, 'completed').length;
    return { upcoming, active, completed };
  }, [assignments]);

  const activeTrip = useMemo(() => findActive(assignments), [assignments]);

  const performLogout = () => {
    setLogoutConfirm(false);
    signOut();
    router.replace('/login');
  };

  const handleLogoutPress = () => {
    if (activeTrip) setLogoutConfirm(true);
    else performLogout();
  };

  return (
    <Screen>
      <ScreenHeader
        title={t('profile.title')}
        onBack={() => router.back()}
        backLabel={t('common.back')}
        variant="large"
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingHorizontal: gutter }]}
        showsVerticalScrollIndicator={false}
      >
        <DriverCard driver={driver} />

        <View style={styles.statsRow}>
          <StatTile value={stats.upcoming} label={t('profile.stats.upcoming')} />
          <StatTile value={stats.active} label={t('profile.stats.active')} accent="cyan" />
          <StatTile value={stats.completed} label={t('profile.stats.completed')} />
        </View>

        <View style={styles.prefs}>
          <AppText variant="micro" color="textSecondary" style={styles.sectionLabel}>
            {t('profile.preferences')}
          </AppText>

          <View style={styles.prefRow}>
            <AppText variant="title" style={styles.prefTitle}>
              {t('profile.appearance')}
            </AppText>
            <View style={styles.inlineControl}>
              <SegmentedControl<ThemeMode>
                size="sm"
                value={theme}
                onChange={setTheme}
                options={[
                  { value: 'dark', label: t('profile.themeDark') },
                  { value: 'light', label: t('profile.themeLight') },
                ]}
              />
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.prefRow}>
            <AppText variant="title" style={styles.prefTitle}>
              {t('profile.language')}
            </AppText>
            <View style={styles.inlineControl}>
              <SegmentedControl<Language>
                size="sm"
                value={language}
                onChange={setLanguage}
                options={LANGUAGES.map((l) => ({ value: l, label: LANGUAGE_LABELS[l].native }))}
              />
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.notifRow}>
            <View style={styles.notifText}>
              <AppText variant="title">{t('profile.notifications')}</AppText>
              <AppText variant="caption" color="textSecondary">
                {t('profile.notificationsHint')}
              </AppText>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={toggleNotifications}
              accessibilityLabel={t('profile.notifications')}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.prefBlock}>
            <AppText variant="title">{t('profile.statusControl')}</AppText>
            <SegmentedControl<StatusControlMode>
              size="sm"
              value={statusControl}
              onChange={setStatusControl}
              options={[
                { value: 'tap', label: t('profile.tapUndo') },
                { value: 'slide', label: t('profile.slide') },
              ]}
            />
            <AppText variant="caption" color="textSecondary">
              {t('profile.statusControlHint')}
            </AppText>
          </View>
        </View>

        <View style={styles.footer}>
          <PressableScale onPress={handleLogoutPress} haptic accessibilityLabel={t('profile.logout')}>
            <LinearGradient
              colors={[colors.red, colors.amber]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.logoutBorder}
            >
              <View style={styles.logoutInner}>
                <AppText variant="button" color="amber">
                  {t('profile.logout')}
                </AppText>
              </View>
            </LinearGradient>
          </PressableScale>

          <AppText variant="caption" color="textTertiary" align="center">
            {t('profile.version', { version: '1.0.0' })}
          </AppText>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={logoutConfirm}
        icon="warning"
        iconColor="amber"
        title={t('dialogs.logoutTitle')}
        message={t('dialogs.logoutBody')}
        confirmLabel={t('dialogs.logout')}
        cancelLabel={t('common.cancel')}
        onConfirm={performLogout}
        onCancel={() => setLogoutConfirm(false)}
      />
    </Screen>
  );
}
