import { StyleSheet } from 'react-native';
import { AppText, Card } from '@/components/ui';
import { spacing, type ColorToken } from '@/theme';

interface StatTileProps {
  value: number;
  label: string;
  accent?: ColorToken;
}

export function StatTile({ value, label, accent = 'textPrimary' }: StatTileProps) {
  return (
    <Card style={styles.tile} padded={false}>
      <AppText variant="h1" color={accent} tabular align="center">
        {value}
      </AppText>
      <AppText variant="caption" color="textSecondary" align="center" numberOfLines={1}>
        {label}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
});
