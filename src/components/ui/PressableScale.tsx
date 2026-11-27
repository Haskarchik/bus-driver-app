import { forwardRef } from 'react';
import { Platform, Pressable, type PressableProps, type View, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';

export interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  haptic?: boolean;
}

/** Pressable with consistent tactile feedback (scale + optional haptic). */
export const PressableScale = forwardRef<View, PressableScaleProps>(function PressableScale(
  { style, pressedStyle, haptic, onPress, disabled, ...rest },
  ref,
) {
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      disabled={disabled}
      onPress={(e) => {
        if (haptic && Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress?.(e);
      }}
      style={({ pressed }) => [
        style,
        pressed && !disabled && [{ transform: [{ scale: 0.98 }], opacity: 0.9 }, pressedStyle],
      ]}
      {...rest}
    />
  );
});
