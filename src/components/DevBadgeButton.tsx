import { AppText, Icon, PressableScale } from '@/components/ui';
import { radii, spacing, useThemedStyles } from '@/theme';

interface DevBadgeButtonProps {
  onPress: () => void;
  compact?: boolean;
}

export function DevBadgeButton({ onPress, compact }: DevBadgeButtonProps) {
  const styles = useThemedStyles((colors) => ({
    btn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.surfaceRaised,
      borderRadius: radii.pill,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      paddingHorizontal: spacing.md,
      minHeight: 36,
    },
    compact: {
      borderRadius: radii.chip,
      paddingHorizontal: spacing.sm,
      minHeight: 28,
    },
  }));

  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel="Open dispatcher simulator"
      style={[styles.btn, compact && styles.compact]}
    >
      <AppText variant="micro" color="textPrimary">
        DEV
      </AppText>
      {!compact && <Icon name="wrench" size={14} color="cyan" />}
    </PressableScale>
  );
}
