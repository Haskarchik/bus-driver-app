import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radii, sizes, spacing, useTheme, type ColorToken } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';

export type ButtonVariant = 'primary' | 'secondary' | 'dangerOutline' | 'warning' | 'ghost';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: 'lg' | 'md' | 'sm';
  subtitle?: string;
  iconRight?: IconName;
  iconLeft?: IconName;
  disabled?: boolean;
  loading?: boolean;
  uppercase?: boolean;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

const HEIGHTS = { lg: sizes.ctaHeight, md: 52, sm: 40 } as const;

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  subtitle,
  iconLeft,
  iconRight,
  disabled,
  loading,
  uppercase,
  haptic,
  style,
  accessibilityHint,
}: ButtonProps) {
  const { colors, shadows } = useTheme();
  const variants: Record<ButtonVariant, { bg: string; border?: string; text: ColorToken; glow?: object }> = {
    primary: { bg: colors.lime, text: 'textOnAccent', glow: shadows.limeGlow },
    warning: { bg: colors.lime, text: 'textOnAccent', glow: shadows.limeGlow },
    secondary: { bg: colors.surfaceRaised, border: colors.borderSubtle, text: 'textPrimary' },
    dangerOutline: { bg: 'transparent', border: colors.red, text: 'red' },
    ghost: { bg: 'transparent', text: 'textSecondary' },
  };
  const v = variants[variant];
  const isDisabled = disabled || loading;
  const textColor: ColorToken = disabled ? 'disabledText' : v.text;

  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      haptic={haptic}
      accessibilityLabel={subtitle ? `${label}. ${subtitle}` : label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      style={[
        styles.base,
        { minHeight: HEIGHTS[size], backgroundColor: disabled ? colors.disabled : v.bg },
        v.border && !disabled ? { borderWidth: 1.5, borderColor: v.border } : null,
        !disabled && v.glow,
        size === 'sm' && styles.sm,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors[v.text]} />
      ) : (
        <View style={styles.content}>
          <View style={styles.row}>
            {iconLeft && <Icon name={iconLeft} size={20} color={textColor} />}
            <AppText
              variant={size === 'sm' ? 'label' : 'button'}
              bold
              color={textColor}
              align="center"
              style={uppercase && styles.upper}
              numberOfLines={2}
            >
              {label}
            </AppText>
            {iconRight && <Icon name={iconRight} size={20} color={textColor} />}
          </View>
          {subtitle ? (
            <AppText variant="caption" color={textColor} align="center" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.button,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sm: { borderRadius: radii.input, paddingHorizontal: spacing.md },
  content: { alignItems: 'center', gap: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1 },
  upper: { textTransform: 'uppercase' },
});
