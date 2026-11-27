import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Badge, CapacityBar, Card, Icon, PlateBadge } from '@/components/ui';
import {
  durationMinutes,
  formatClock,
  isOverCapacity,
  isOvernight,
  startDateKey,
} from '@/domain/schedule';
import type { Assignment } from '@/domain/types';
import { radii, spacing, useThemedStyles } from '@/theme';
import { formatDayHeading } from './formatters';

interface TripOverviewCardProps {
  assignment: Assignment;
  todayKey: string;
}

export function TripOverviewCard({ assignment, todayKey }: TripOverviewCardProps) {
  const { t, i18n } = useTranslation();
  const styles = useThemedStyles((colors) => ({
    card: { gap: spacing.md },
    top: { gap: spacing.xs },
    scheduleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', rowGap: 4 },
    overnight: { marginLeft: spacing.xs },
    placesBox: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radii.input,
      padding: spacing.md,
      gap: spacing.xs,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
    },
    placeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
    placeLabel: { width: 46, textTransform: 'uppercase' },
    flex: { flex: 1 },
    busRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    passengersBlock: { gap: spacing.sm },
    passengersHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    seatRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    notes: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.sm,
      backgroundColor: colors.cyanSoft,
      borderRadius: radii.input,
      padding: spacing.md,
    },
  }));

  const day = formatDayHeading(startDateKey(assignment), todayKey, i18n.language, t);
  const startClock = formatClock(assignment.start.time);
  const endClock = formatClock(assignment.end.time);
  const mins = durationMinutes(assignment);
  const overnight = isOvernight(assignment);
  const overCap = isOverCapacity(assignment);

  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <AppText variant="h1" numberOfLines={2}>
          {assignment.client}
        </AppText>
        <View style={styles.scheduleRow}>
          <AppText variant="label" color="textSecondary">
            {day.primary}
            {day.secondary ? ` · ${day.secondary}` : ''} ·{' '}
          </AppText>
          <AppText variant="label" color="cyan" bold tabular>
            {startClock} → {endClock}
          </AppText>
          <AppText variant="label" color="textSecondary" tabular>
            {' '}
            · ({t('detail.duration', { n: mins })})
          </AppText>
          {overnight ? <Badge label={t('detail.overnight')} tone="cyan" style={styles.overnight} /> : null}
        </View>
      </View>

      <View style={styles.placesBox}>
        <View style={styles.placeRow}>
          <AppText variant="caption" color="textTertiary" style={styles.placeLabel}>
            {t('detail.start')}
          </AppText>
          <AppText variant="label" color="textPrimary" style={styles.flex}>
            {assignment.start.place}
          </AppText>
        </View>
        <View style={styles.placeRow}>
          <AppText variant="caption" color="textTertiary" style={styles.placeLabel}>
            {t('detail.end')}
          </AppText>
          <AppText variant="label" color="textPrimary" style={styles.flex}>
            {assignment.end.place}
          </AppText>
        </View>
      </View>

      <View style={styles.busRow}>
        <PlateBadge plate={assignment.bus.plate} variant="amber" size="lg" />
        {assignment.bus.model ? (
          <AppText variant="body" color="textSecondary" numberOfLines={1} style={styles.flex}>
            {assignment.bus.model}
          </AppText>
        ) : null}
      </View>

      <View style={styles.passengersBlock}>
        <View style={styles.passengersHeader}>
          <AppText variant="label" color="textSecondary">
            {t('detail.passengers')}
          </AppText>
          <View style={styles.seatRight}>
            {overCap ? <Badge label={t('assignments.overCapacity')} tone="red" /> : null}
            <AppText variant="bodyStrong" color={overCap ? 'red' : 'textPrimary'} tabular>
              {t('detail.seats', { passengers: assignment.passengers, seats: assignment.bus.seats })}
            </AppText>
          </View>
        </View>
        <CapacityBar value={assignment.passengers} max={assignment.bus.seats} />
      </View>

      {assignment.notes ? (
        <View style={styles.notes}>
          <Icon name="note" size={18} color="cyan" />
          <View style={styles.flex}>
            <AppText variant="micro" color="cyan">
              {t('detail.notes')}
            </AppText>
            <AppText variant="label" color="textPrimary">
              {assignment.notes}
            </AppText>
          </View>
        </View>
      ) : null}
    </Card>
  );
}
