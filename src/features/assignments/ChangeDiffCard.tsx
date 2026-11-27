import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Button, Card, Icon } from '@/components/ui';
import type { DispatcherChange } from '@/domain/types';
import { spacing } from '@/theme';
import { formatRelativeAgo } from './formatters';

interface ChangeDiffCardProps {
  change: DispatcherChange;
  onAcknowledge: () => void;
}

/**
 * Displays before -> after diffs for a dispatcher change and requires
 * explicit confirmation before the driver can advance trip status.
 */
export function ChangeDiffCard({ change, onAcknowledge }: ChangeDiffCardProps) {
  const { t } = useTranslation();
  const ago = formatRelativeAgo(change.receivedAt, Date.now(), t);

  return (
    <Card tone="warning" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <AppText variant="bodyStrong" color="amber">
            {t(`detail.change.${change.kind}`)}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            · {t('detail.change.receivedAgo', { ago })}
          </AppText>
        </View>
        <Icon name="warning" size={20} color="amber" />
      </View>

      <AppText variant="body" color="textPrimary">
        {change.reason}
      </AppText>

      {change.diffs.length > 0 ? (
        <View style={styles.diffList}>
          {change.diffs.map((d) => {
            const before = d.field === 'status' ? t(`status.${d.before}` as never) : d.before;
            const after = d.field === 'status' ? t(`status.${d.after}` as never) : d.after;
            return (
              <View key={d.field} style={styles.diffRow}>
                <AppText variant="label" color="textSecondary" style={styles.fieldLabel}>
                  {t(`detail.change.fields.${d.field}`)}:
                </AppText>
                <View style={styles.values}>
                  <AppText variant="label" color="textTertiary" strike tabular>
                    {before}
                  </AppText>
                  <AppText variant="label" color="textSecondary">
                    →
                  </AppText>
                  <AppText variant="label" bold color="amber" tabular>
                    {after}
                  </AppText>
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <AppText variant="label" color="textSecondary">
          {t('detail.change.addedBody')}
        </AppText>
      )}

      <Button label={t('detail.change.acknowledge')} onPress={onAcknowledge} uppercase haptic style={styles.cta} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap', flex: 1 },
  diffList: { gap: spacing.xs },
  diffRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
  fieldLabel: { minWidth: 84 },
  values: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end' },
  cta: { borderRadius: 999, marginTop: spacing.xs },
});
