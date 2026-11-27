import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Badge, Card } from '@/components/ui';
import { formatClock } from '@/domain/schedule';
import type { IssueReport } from '@/domain/types';
import { spacing } from '@/theme';

interface ReportedIssuesListProps {
  issues: readonly IssueReport[];
}

export function ReportedIssuesList({ issues }: ReportedIssuesListProps) {
  const { t } = useTranslation();
  if (issues.length === 0) return null;

  return (
    <View style={styles.section}>
      <AppText variant="label" color="textSecondary">
        {t('detail.reportedIssues')}
      </AppText>
      {issues.map((item) => (
        <Card key={item.id} style={styles.card}>
          <View style={styles.top}>
            <View style={styles.badges}>
              <Badge label={t(`issue.${item.category}`)} tone="amber" />
              {item.delayMinutes ? (
                <Badge
                  label={
                    item.delayMinutes >= 45
                      ? t('issue.delayMax')
                      : t('issue.delay', { n: item.delayMinutes })
                  }
                  tone="neutral"
                />
              ) : null}
            </View>
            <AppText variant="caption" color="textTertiary" tabular>
              {formatClock(item.reportedAt)}
            </AppText>
          </View>
          {item.note ? (
            <AppText variant="label" color="textPrimary">
              {item.note}
            </AppText>
          ) : null}
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  card: { gap: spacing.sm, padding: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  badges: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap', flex: 1 },
});
