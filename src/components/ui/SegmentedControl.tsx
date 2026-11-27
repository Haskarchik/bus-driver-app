import { View, type StyleProp, type ViewStyle } from 'react-native';
import { radii, spacing, useThemedStyles } from '@/theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'md' | 'sm';
  style?: StyleProp<ViewStyle>;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  style,
}: SegmentedControlProps<T>) {
  const styles = useThemedStyles((colors, shadows, isDark) => ({
    track: {
      flexDirection: 'row',
      backgroundColor: isDark ? colors.surface : colors.surfaceRaised,
      borderRadius: radii.button,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      padding: 3,
    },
    trackSm: { borderRadius: radii.pill },
    segment: {
      flex: 1,
      minHeight: 44,
      borderRadius: radii.input,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.sm,
    },
    segmentSm: { minHeight: 36, borderRadius: radii.pill },
    active: {
      backgroundColor: isDark ? colors.surfacePressed : colors.surface,
      ...(isDark ? null : shadows.card),
    },
  }));

  return (
    <View style={[styles.track, size === 'sm' && styles.trackSm, style]} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <PressableScale
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={[styles.segment, size === 'sm' && styles.segmentSm, active && styles.active]}
          >
            <AppText
              variant={size === 'sm' ? 'label' : 'body'}
              color={active ? 'textPrimary' : 'textSecondary'}
              bold={active}
              align="center"
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {o.label}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}
