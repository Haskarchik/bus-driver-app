import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Icon, PressableScale, type IconName } from '@/components/ui';
import { radii, spacing, useThemedStyles } from '@/theme';

interface QuickActionsProps {
  onNavigate: () => void;
  onCall: () => void;
  onReport: () => void;
  hideTitle?: boolean;
}

export function QuickActions({ onNavigate, onCall, onReport, hideTitle }: QuickActionsProps) {
  const { t } = useTranslation();
  const styles = useThemedStyles((colors, shadows, isDark) => ({
    section: { gap: spacing.sm },
    row: { flexDirection: 'row', gap: spacing.sm },
    tile: {
      flex: 1,
      minHeight: 74,
      backgroundColor: isDark ? colors.surfaceRaised : colors.surface,
      borderRadius: radii.input,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.sm,
      gap: 6,
      ...(isDark ? null : shadows.card),
    },
  }));

  const items: { key: string; icon: IconName; label: string; onPress: () => void }[] = [
    { key: 'nav', icon: 'map', label: t('detail.navigate'), onPress: onNavigate },
    { key: 'call', icon: 'phone', label: t('detail.callDispatch'), onPress: onCall },
    { key: 'issue', icon: 'warning', label: t('detail.reportIssue'), onPress: onReport },
  ];

  return (
    <View style={styles.section}>
      {!hideTitle ? (
        <AppText variant="label" color="textSecondary">
          {t('detail.quickActions')}
        </AppText>
      ) : null}
      <View style={styles.row}>
        {items.map((item) => (
          <PressableScale key={item.key} onPress={item.onPress} haptic style={styles.tile}>
            <Icon name={item.icon} size={22} color="textPrimary" />
            <AppText variant="caption" color="textPrimary" align="center" numberOfLines={2}>
              {item.label}
            </AppText>
          </PressableScale>
        ))}
      </View>
    </View>
  );
}
