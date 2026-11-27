import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { sizes, spacing, useResponsive } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  right?: ReactNode;
  variant?: 'compact' | 'large';
}

export function ScreenHeader({ title, onBack, backLabel = 'Back', right, variant = 'compact' }: ScreenHeaderProps) {
  const { gutter } = useResponsive();
  return (
    <View style={[styles.root, { paddingHorizontal: gutter }]}>
      {onBack ? (
        <Pressable
          onPress={onBack}
          hitSlop={8}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel={backLabel}
        >
          <Icon name="back" size={24} />
        </Pressable>
      ) : null}
      <AppText
        variant={variant === 'large' ? 'h1' : 'title'}
        style={[styles.title, variant === 'compact' && styles.compactTitle]}
        numberOfLines={1}
        accessibilityRole="header"
      >
        {title}
      </AppText>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { minHeight: sizes.headerHeight, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  back: { width: 40, height: 44, justifyContent: 'center' },
  title: { flex: 1 },
  compactTitle: { textTransform: 'uppercase', letterSpacing: 0.4 },
});
