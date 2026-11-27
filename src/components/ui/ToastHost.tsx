import { useEffect, useRef } from 'react';
import { Animated, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUiStore } from '@/store/uiStore';
import { motion, radii, spacing, useResponsive, useThemedStyles } from '@/theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export function ToastHost() {
  const toast = useUiStore((s) => s.toast);
  const hide = useUiStore((s) => s.hideToast);
  const insets = useSafeAreaInsets();
  const { contentWidth, gutter } = useResponsive();
  const anim = useRef(new Animated.Value(0)).current;

  const styles = useThemedStyles((colors, shadows) => ({
    host: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
    toast: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.surfaceFloating,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      paddingVertical: spacing.sm,
      paddingLeft: spacing.lg,
      paddingRight: spacing.sm,
      minHeight: 56,
      ...shadows.card,
    },
    message: { flex: 1 },
    action: {
      backgroundColor: colors.lime,
      borderRadius: radii.pill,
      paddingHorizontal: spacing.lg,
      minHeight: 40,
      justifyContent: 'center',
    },
  }));

  useEffect(() => {
    if (!toast) return;
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, useNativeDriver: Platform.OS !== 'web', friction: 8 }).start();
    const timer = setTimeout(() => hide(toast.id), motion.toastMs);
    return () => clearTimeout(timer);
  }, [anim, hide, toast]);

  if (!toast) return null;

  return (
    <View pointerEvents="box-none" style={[styles.host, { bottom: insets.bottom + 96 }]}>
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={[
          styles.toast,
          {
            width: contentWidth - gutter * 2,
            opacity: anim,
            transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
          },
        ]}
      >
        <AppText variant="body" style={styles.message} numberOfLines={2}>
          {toast.message}
          {toast.emphasis ? <AppText variant="body" bold>{` ${toast.emphasis}`}</AppText> : null}
        </AppText>
        {toast.action ? (
          <PressableScale
            haptic
            onPress={() => {
              toast.action?.onPress();
              hide(toast.id);
            }}
            style={styles.action}
          >
            <AppText variant="bodyStrong" color="textOnAccent">
              {toast.action.label}
            </AppText>
          </PressableScale>
        ) : null}
      </Animated.View>
    </View>
  );
}
