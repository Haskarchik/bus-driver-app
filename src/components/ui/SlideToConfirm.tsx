import { useRef, useState } from 'react';
import { Animated, PanResponder, Platform, View, type LayoutChangeEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
import { radii, sizes, spacing, useThemedStyles } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

interface SlideToConfirmProps {
  label: string;
  hint: string;
  onConfirm: () => void;
}

const KNOB = sizes.ctaHeight - 8;
const THRESHOLD = 0.72;

export function SlideToConfirm({ label, hint, onConfirm }: SlideToConfirmProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const maxRef = useRef(0);
  maxRef.current = Math.max(0, trackWidth - KNOB - 8);

  const onConfirmRef = useRef(onConfirm);
  onConfirmRef.current = onConfirm;

  const styles = useThemedStyles((colors, shadows) => ({
    track: {
      height: sizes.ctaHeight,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSlide,
      borderWidth: 1.5,
      borderColor: colors.lime,
      justifyContent: 'center',
      padding: 3,
      overflow: 'hidden',
      ...shadows.limeGlow,
    },
    fill: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      borderRadius: radii.pill,
      backgroundColor: colors.limeSoft,
    },
    labelWrap: { position: 'absolute', left: KNOB + spacing.md, right: spacing.lg, alignItems: 'center' },
    label: { textTransform: 'uppercase' },
    knob: {
      width: KNOB,
      height: KNOB,
      borderRadius: KNOB / 2,
      backgroundColor: colors.lime,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }));

  const reset = () =>
    Animated.spring(x, { toValue: 0, useNativeDriver: false, friction: 7, tension: 80 }).start();

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 4,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => {
        const clamped = Math.min(Math.max(0, g.dx), maxRef.current);
        x.setValue(clamped);
      },
      onPanResponderRelease: (_, g) => {
        if (maxRef.current > 0 && g.dx >= maxRef.current * THRESHOLD) {
          Animated.timing(x, { toValue: maxRef.current, duration: 90, useNativeDriver: false }).start(() => {
            if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onConfirmRef.current();
            x.setValue(0);
          });
        } else {
          reset();
        }
      },
      onPanResponderTerminate: reset,
    }),
  ).current;

  const onLayout = (e: LayoutChangeEvent) => setTrackWidth(e.nativeEvent.layout.width);

  const labelOpacity = x.interpolate({
    inputRange: [0, Math.max(1, maxRef.current * 0.55)],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const fillWidth = Animated.add(x, KNOB + 4);

  return (
    <View
      style={styles.track}
      onLayout={onLayout}
      accessibilityRole="adjustable"
      accessibilityLabel={`${label}. ${hint}`}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={() => onConfirm()}
    >
      <Animated.View style={[styles.fill, { width: fillWidth }]} pointerEvents="none" />

      <Animated.View style={[styles.labelWrap, { opacity: labelOpacity }]} pointerEvents="none">
        <AppText variant="button" color="limeText" align="center" numberOfLines={1} selectable={false} style={styles.label}>
          {label}
        </AppText>
        <AppText variant="caption" color="textSecondary" align="center" numberOfLines={1} selectable={false}>
          {hint}
        </AppText>
      </Animated.View>

      <Animated.View
        style={[
          styles.knob,
          Platform.OS === 'web' && ({ cursor: 'grab' } as object),
          { transform: [{ translateX: x }] },
        ]}
        {...responder.panHandlers}
      >
        <Icon name="chevronsRight" size={28} color="textOnAccent" />
      </Animated.View>
    </View>
  );
}
