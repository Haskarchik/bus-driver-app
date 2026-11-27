import { Fragment } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Card, Icon } from '@/components/ui';
import { formatClock } from '@/domain/schedule';
import { canRevert, reachedAt, statusIndex } from '@/domain/statusMachine';
import { STATUS_FLOW, type Assignment } from '@/domain/types';
import { spacing, useThemedStyles } from '@/theme';

interface StatusStepperProps {
  assignment: Assignment;
  onStepBack: () => void;
}

export function StatusStepper({ assignment, onStepBack }: StatusStepperProps) {
  const { t } = useTranslation();
  const styles = useThemedStyles((colors) => ({
    card: { gap: spacing.md },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    revertBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 32, paddingHorizontal: 4 },
    trackRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md },
    dotWrap: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    dotHalo: { backgroundColor: colors.limeSoft },
    dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.surfacePressed },
    dotFilled: { backgroundColor: colors.lime },
    connector: { flex: 1, height: 2, backgroundColor: colors.surfacePressed },
    connectorFilled: { backgroundColor: colors.lime },
    labelsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 2 },
    labelCell: { flex: 1, alignItems: 'center', gap: 2 },
    stepLabel: { fontSize: 11, lineHeight: 14 },
  }));

  const currentIdx = statusIndex(assignment.status);
  const revertable = canRevert(assignment);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText variant="label" color="textSecondary">
          {t('detail.progress')}
        </AppText>
        {revertable ? (
          <Pressable
            onPress={onStepBack}
            hitSlop={10}
            style={styles.revertBtn}
            accessibilityRole="button"
            accessibilityLabel={t('detail.stepBack')}
          >
            <Icon name="undo" size={15} color="textSecondary" />
            <AppText variant="caption" color="textSecondary">
              {t('detail.stepBack')}
            </AppText>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.trackRow}>
        {STATUS_FLOW.map((step, idx) => {
          const done = currentIdx > idx;
          const active = currentIdx === idx;
          return (
            <Fragment key={step}>
              <View style={[styles.dotWrap, active && styles.dotHalo]}>
                <View style={[styles.dot, (done || active) && styles.dotFilled]} />
              </View>
              {idx < STATUS_FLOW.length - 1 ? (
                <View style={[styles.connector, currentIdx > idx && styles.connectorFilled]} />
              ) : null}
            </Fragment>
          );
        })}
      </View>

      <View style={styles.labelsRow}>
        {STATUS_FLOW.map((step, idx) => {
          const active = currentIdx === idx;
          const stamp = idx > 0 ? reachedAt(assignment, step) : null;
          return (
            <View key={step} style={styles.labelCell}>
              <AppText
                variant="caption"
                bold={active}
                color={active ? 'limeText' : currentIdx > idx ? 'textPrimary' : 'textTertiary'}
                align="center"
                numberOfLines={2}
                style={styles.stepLabel}
              >
                {t(`statusShort.${step}`)}
              </AppText>
              {stamp ? (
                <AppText variant="caption" color={active ? 'limeText' : 'textSecondary'} tabular align="center">
                  {formatClock(stamp)}
                </AppText>
              ) : null}
            </View>
          );
        })}
      </View>
    </Card>
  );
}
