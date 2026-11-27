import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Badge, Card, Icon, PlateBadge, PressableScale } from '@/components/ui';
import { formatClock, isOverCapacity, isOvernight } from '@/domain/schedule';
import { isActiveStatus } from '@/domain/statusMachine';
import type { Assignment } from '@/domain/types';
import { pluralKey } from '@/i18n';
import { radii, spacing, useThemedStyles } from '@/theme';
import { STATUS_TONE } from './formatters';

interface AssignmentCardProps {
  assignment: Assignment;
  onPress: () => void;
}

export function AssignmentCard({ assignment, onPress }: AssignmentCardProps) {
  const { t, i18n } = useTranslation();
  const styles = useThemedStyles((colors) => ({
    card: { gap: spacing.sm },
    activeBorder: { borderColor: colors.lime },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
    timeGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    overnightPill: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radii.chip,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
    },
    clientRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    flex: { flex: 1 },
    routeBox: { paddingVertical: 2 },
    metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.md, marginTop: 2 },
    metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    issueDot: { marginLeft: 'auto' },
    changeStrip: {
      marginTop: spacing.xs,
      borderRadius: radii.input,
      borderWidth: 1,
      borderColor: colors.amber,
      backgroundColor: colors.amberSoft,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
  }));

  const hasChange = assignment.pendingChange !== null;
  const active = isActiveStatus(assignment.status);
  const completed = assignment.status === 'completed';
  const cancelled = assignment.status === 'cancelled';
  const overnight = isOvernight(assignment);
  const overCap = isOverCapacity(assignment);

  const tone = hasChange ? 'warning' : active ? 'live' : completed ? 'muted' : 'default';
  const startClock = formatClock(assignment.start.time);
  const endClock = formatClock(assignment.end.time);
  const stopsLabel = t(pluralKey('common.stops', assignment.route.length, i18n.language), {
    n: assignment.route.length,
  });

  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={`${startClock} to ${endClock}, ${assignment.client}, ${t(`status.${assignment.status}`)}`}
    >
      <Card tone={tone} style={[styles.card, active && !hasChange && styles.activeBorder]}>
        <View style={styles.topRow}>
          <View style={styles.timeGroup}>
            <AppText
              variant="time"
              color={cancelled ? 'textTertiary' : completed ? 'textSecondary' : 'cyan'}
              tabular
              strike={cancelled}
            >
              {startClock} – {endClock}
            </AppText>
            {overnight ? (
              <View style={styles.overnightPill}>
                <AppText variant="caption" bold color="textPrimary">
                  {t('common.nextDayShort')}
                </AppText>
              </View>
            ) : null}
          </View>
          <Badge label={t(`statusShort.${assignment.status}`)} tone={STATUS_TONE[assignment.status]} />
        </View>

        <View style={styles.clientRow}>
          <Badge label={t(`type.${assignment.type}`)} tone="neutral" />
          <AppText
            variant="title"
            color={cancelled ? 'textTertiary' : 'textPrimary'}
            strike={cancelled}
            numberOfLines={1}
            style={styles.flex}
          >
            {assignment.client}
          </AppText>
          {completed ? <Icon name="checkCircle" size={18} color="green" /> : null}
        </View>

        <View style={styles.routeBox}>
          <AppText variant="body" color="textSecondary" numberOfLines={2}>
            {assignment.start.place} →{'\n'}
            {assignment.end.place}
          </AppText>
        </View>

        <View style={styles.metaRow}>
          <PlateBadge plate={assignment.bus.plate} />
          <View style={styles.metaItem}>
            <Icon name="bus" size={15} color={overCap ? 'red' : 'textSecondary'} />
            <AppText variant="label" color={overCap ? 'red' : 'textSecondary'} tabular bold={overCap}>
              {assignment.passengers} / {assignment.bus.seats} {t('assignments.pax')}
            </AppText>
          </View>
          <AppText variant="label" color="textSecondary">
            {stopsLabel}
          </AppText>
          {assignment.issues.length > 0 ? (
            <View style={styles.issueDot} accessibilityLabel={t('assignments.cardFlags.issue')}>
              <Icon name="warning" size={14} color="amber" />
            </View>
          ) : null}
        </View>

        {assignment.pendingChange ? (
          <View style={styles.changeStrip}>
            <AppText variant="label" bold color="amber" align="center" numberOfLines={1}>
              {t(`assignments.cardFlags.${assignment.pendingChange.kind}`)}
            </AppText>
          </View>
        ) : null}
      </Card>
    </PressableScale>
  );
}
