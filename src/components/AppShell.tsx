import type { PropsWithChildren } from 'react';
import { Platform, View } from 'react-native';
import { radii, sizes, useResponsive, useThemedStyles } from '@/theme';

export function AppShell({ children }: PropsWithChildren) {
  const { isWide, contentWidth } = useResponsive();
  const styles = useThemedStyles((colors) => ({
    phone: { flex: 1, backgroundColor: colors.screen },
    canvas: {
      flex: 1,
      backgroundColor: colors.canvas,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: Platform.OS === 'web' ? 16 : 0,
    },
    frame: {
      flex: 1,
      maxWidth: sizes.maxContentWidth,
      backgroundColor: colors.screen,
      overflow: 'hidden',
      borderRadius: Platform.OS === 'web' ? radii.sheet : 0,
      borderWidth: Platform.OS === 'web' ? 1 : 0,
      borderColor: colors.borderStrong,
    },
  }));

  if (!isWide) return <View style={styles.phone}>{children}</View>;

  return (
    <View style={styles.canvas}>
      <View style={[styles.frame, { width: contentWidth }]}>{children}</View>
    </View>
  );
}
