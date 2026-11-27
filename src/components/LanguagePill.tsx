import { Pressable, View } from 'react-native';
import { AppText } from '@/components/ui';
import { LANGUAGE_LABELS, LANGUAGES } from '@/i18n';
import { useSettingsStore } from '@/store/settingsStore';
import { radii, spacing, useThemedStyles } from '@/theme';

export function LanguagePill() {
  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);

  const styles = useThemedStyles((colors, _shadows, isDark) => ({
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceRaised,
      borderRadius: radii.pill,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      padding: 3,
    },
    item: {
      paddingHorizontal: spacing.md,
      minHeight: 32,
      borderRadius: radii.pill,
      justifyContent: 'center',
      alignItems: 'center',
    },
    active: { backgroundColor: isDark ? colors.surfacePressed : colors.surface },
  }));

  return (
    <View style={styles.pill} accessibilityRole="tablist">
      {LANGUAGES.map((lang) => {
        const active = language === lang;
        return (
          <Pressable
            key={lang}
            onPress={() => setLanguage(lang)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.item, active && styles.active]}
          >
            <AppText variant="label" bold={active} color={active ? 'textPrimary' : 'textSecondary'}>
              {LANGUAGE_LABELS[lang].short}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
