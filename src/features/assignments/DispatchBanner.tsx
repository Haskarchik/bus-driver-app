import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Icon, PressableScale } from '@/components/ui';
import { pluralKey } from '@/i18n';
import { radii, spacing, useThemedStyles } from '@/theme';

interface DispatchBannerProps {
  count: number;
  onPress: () => void;
}

export function DispatchBanner({ count, onPress }: DispatchBannerProps) {
  const { t, i18n } = useTranslation();
  const styles = useThemedStyles((colors, shadows) => ({
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.amberPlate,
      borderRadius: radii.card,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      minHeight: 62,
      ...shadows.amberGlow,
    },
    text: { flex: 1, gap: 2 },
    subRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  }));

  const headline = t(pluralKey('assignments.changesBanner', count, i18n.language), { n: count });

  return (
    <PressableScale
      onPress={onPress}
      haptic
      accessibilityLabel={`${headline}. ${t('assignments.changesBannerHint')}`}
      style={styles.banner}
    >
      <Icon name="alert" size={22} color="textOnAccent" />
      <View style={styles.text}>
        <AppText variant="bodyStrong" color="textOnAccent" numberOfLines={2}>
          {headline}
        </AppText>
        <View style={styles.subRow}>
          <AppText variant="label" color="textOnAccent" numberOfLines={1}>
            · {t('assignments.changesBannerHint')}
          </AppText>
          <Icon name="chevronRight" size={16} color="textOnAccent" />
        </View>
      </View>
    </PressableScale>
  );
}
