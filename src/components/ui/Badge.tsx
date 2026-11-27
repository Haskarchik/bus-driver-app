import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radii, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';

export type BadgeTone = 'lime' | 'amber' | 'cyan' | 'red' | 'neutral' | 'green';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, tone = 'neutral', style }: BadgeProps) {
  const { colors } = useTheme();
  const tones: Record<BadgeTone, { bg: string; fg: string }> = {
    lime: { bg: colors.lime, fg: colors.textOnAccent },
    amber: { bg: colors.amberPlate, fg: colors.textOnAccent },
    cyan: { bg: colors.cyanSoft, fg: colors.cyan },
    red: { bg: colors.redSoft, fg: colors.red },
    green: { bg: colors.greenSoft, fg: colors.green },
    neutral: { bg: colors.surfaceRaised, fg: colors.textSecondary },
  };
  const t = tones[tone];

  return (
    <View style={[styles.base, { backgroundColor: t.bg }, style]}>
      <AppText variant="micro" style={{ color: t.fg }} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.chip,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
});
