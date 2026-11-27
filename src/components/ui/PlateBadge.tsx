import { StyleSheet, View } from 'react-native';
import { radii, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';

interface PlateBadgeProps {
  plate: string;
  variant?: 'amber' | 'dark';
  size?: 'md' | 'lg';
}

export function PlateBadge({ plate, variant = 'dark', size = 'md' }: PlateBadgeProps) {
  const { colors } = useTheme();
  const amber = variant === 'amber';
  return (
    <View
      accessibilityLabel={`Bus ${plate}`}
      style={[
        styles.base,
        amber
          ? { backgroundColor: colors.amberPlate }
          : { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.borderSubtle },
        size === 'lg' && styles.lg,
      ]}
    >
      <AppText
        variant={size === 'lg' ? 'title' : 'label'}
        bold={amber}
        tabular
        style={{ color: amber ? colors.textOnAccent : colors.textPrimary, letterSpacing: 0.5 }}
      >
        {plate}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.chip, paddingHorizontal: spacing.sm, paddingVertical: 3, alignSelf: 'flex-start' },
  lg: { paddingHorizontal: spacing.md, paddingVertical: 5 },
});
