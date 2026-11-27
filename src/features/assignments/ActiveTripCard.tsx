import { useEffect, useRef } from 'react';
import { Animated, Platform, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Card, Icon, PressableScale } from '@/components/ui';
import { formatClock, isOvernight } from '@/domain/schedule';
import type { Assignment } from '@/domain/types';
import { radii, spacing, useThemedStyles } from '@/theme';

interface ActiveTripCardProps {
  assignment: Assignment;
  onPress: () => void;
}

export function ActiveTripCard({ assignment, onPress }: ActiveTripCardProps) {
  const { t } = useTranslation();
  const pulse = useRef(new Animated.Value(1)).current;

  const styles = useThemedStyles((colors) => ({
    card: { flexDirection: 'row', gap: spacing.lg, alignItems: 'center' },
    left: { alignItems: 'center', gap: spacing.sm, width: 64 },
    livePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.redSoft,
      borderRadius: radii.chip,
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
    },
    dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.red },
    signalWrap: { opacity: 0.7 },
    right: { flex: 1, gap: 3 },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    flex: { flex: 1 },
    ctaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.xs },
  }));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.35, duration: 900, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <PressableScale onPress={onPress} haptic accessibilityLabel={`${t('assignments.openActiveTrip')}: ${assignment.client}`}>
      <Card tone="live" style={styles.card}>
        <View style={styles.left}>
          <View style={styles.livePill}>
            <Animated.View style={[styles.dot, { opacity: pulse }]} />
            <AppText variant="micro" color="red">
              {t('assignments.live')}
            </AppText>
          </View>
          <View style={styles.signalWrap}>
            <Icon name="live" size={38} color="textTertiary" />
          </View>
        </View>

        <View style={styles.right}>
          <View style={styles.statusRow}>
            <AppText variant="title" color="limeText" numberOfLines={1} style={styles.flex}>
              {t(`status.${assignment.status}`)}
            </AppText>
            <AppText variant="caption" color="cyan" tabular>
              {formatClock(assignment.start.time)}
              {isOvernight(assignment) ? ` ${t('common.nextDayShort')}` : ''}
            </AppText>
          </View>
          <AppText variant="body" color="textPrimary" numberOfLines={1}>
            · {assignment.client}
          </AppText>
          <AppText variant="label" color="textSecondary" tabular numberOfLines={1}>
            · {assignment.bus.plate}
          </AppText>
          <View style={styles.ctaRow}>
            <AppText variant="bodyStrong" color="limeText">
              {t('assignments.openActiveTrip')}
            </AppText>
            <Icon name="forward" size={16} color="limeText" />
          </View>
        </View>
      </Card>
    </PressableScale>
  );
}
