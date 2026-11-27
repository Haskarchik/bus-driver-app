import { Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui';
import { useSettingsStore } from '@/store/settingsStore';
import { radii, useTheme } from '@/theme';

/** Compact Dark/Light toggle button shown on the Login top bar. */
export function ThemePill() {
  const { t } = useTranslation();
  const { isDark, colors } = useTheme();
  const setTheme = useSettingsStore((s) => s.setTheme);

  return (
    <Pressable
      onPress={() => setTheme(isDark ? 'light' : 'dark')}
      accessibilityRole="button"
      accessibilityLabel={isDark ? t('profile.themeLight') : t('profile.themeDark')}
      style={[
        styles.pill,
        { backgroundColor: colors.surfaceRaised, borderColor: colors.borderSubtle },
      ]}
    >
      <Icon name={isDark ? 'sun' : 'moon'} size={18} color={isDark ? 'amber' : 'cyan'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
