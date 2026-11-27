import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radii, spacing, useTheme } from '@/theme';

export type CardTone = 'default' | 'warning' | 'live' | 'muted';

interface CardProps {
  tone?: CardTone;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Card({ tone = 'default', padded = true, style, children }: PropsWithChildren<CardProps>) {
  const { colors, shadows } = useTheme();
  const tones: Record<CardTone, ViewStyle> = {
    default: { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
    muted: { backgroundColor: colors.surfaceMuted, borderColor: colors.borderSubtle },
    warning: { backgroundColor: colors.surfaceWarning, borderColor: colors.amber, ...shadows.amberGlow },
    live: { backgroundColor: colors.surface, borderColor: colors.borderStrong },
  };

  return <View style={[styles.base, shadows.card, tones[tone], padded && styles.padded, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.card, borderWidth: 1 },
  padded: { padding: spacing.lg },
});
