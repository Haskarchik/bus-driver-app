import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, useResponsive, useTheme } from '@/theme';

interface ScreenProps {
  footer?: ReactNode;
}

export function Screen({ footer, children }: PropsWithChildren<ScreenProps>) {
  const insets = useSafeAreaInsets();
  const { gutter } = useResponsive();
  const { colors } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.screen, paddingTop: insets.top }]}>
      <View style={styles.body}>{children}</View>
      {footer ? (
        <View
          style={[
            styles.footer,
            {
              backgroundColor: colors.surfaceFooter,
              borderTopColor: colors.borderSubtle,
              paddingHorizontal: gutter,
              paddingBottom: Math.max(insets.bottom, spacing.lg),
            },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1 },
  footer: { paddingTop: spacing.md, borderTopWidth: 1 },
});
