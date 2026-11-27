import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Icon } from '@/components/ui';
import { routeProgress } from '@/domain/schedule';
import type { Assignment } from '@/domain/types';
import { pluralKey } from '@/i18n';
import { spacing, useTheme, useThemedStyles } from '@/theme';

interface RouteTimelineProps {
  assignment: Assignment;
}

export function RouteTimeline({ assignment }: RouteTimelineProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    section: { gap: spacing.md },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    list: { paddingLeft: 2 },
    row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
    time: { width: 46, paddingTop: 1 },
    track: { width: 22, alignItems: 'center' },
    node: {
      width: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: c.surfacePressed,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 3,
    },
    nodeStartPending: { backgroundColor: c.limeSoft, borderWidth: 2, borderColor: c.lime },
    nodePassed: { backgroundColor: c.lime },
    nodeActive: { width: 20, height: 20, borderRadius: 10, backgroundColor: c.cyanSoft, marginTop: 1 },
    activeCore: { width: 10, height: 10, borderRadius: 5, backgroundColor: c.cyan },
    line: { width: 2, flex: 1, minHeight: 28, marginVertical: 3 },
    info: { flex: 1, gap: 2 },
    infoSpaced: { paddingBottom: spacing.lg },
  }));

  const { currentIndex } = routeProgress(assignment);
  const stopsCount = t(pluralKey('common.stops', assignment.route.length, i18n.language), {
    n: assignment.route.length,
  });

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <AppText variant="label" color="textSecondary">
          {t('detail.route')}
        </AppText>
        <AppText variant="caption" color="textTertiary">
          {stopsCount}
        </AppText>
      </View>

      <View style={styles.list}>
        {assignment.route.map((stop, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === assignment.route.length - 1;
          const passed = currentIndex > idx;
          const active = currentIndex === idx;
          const upcoming = !passed && !active;

          const role = isFirst ? t('detail.pickup') : isLast ? t('detail.dropoff') : null;
          const placeDetail = isFirst
            ? assignment.start.place
            : isLast
              ? assignment.end.place
              : stop.stop;

          return (
            <View key={`${stop.time}-${stop.stop}-${idx}`} style={styles.row}>
              <AppText
                variant="body"
                tabular
                bold={active}
                color={active ? 'cyan' : passed ? 'limeText' : 'textSecondary'}
                style={styles.time}
              >
                {stop.time}
              </AppText>

              <View style={styles.track}>
                <View
                  style={[
                    styles.node,
                    passed && styles.nodePassed,
                    active && styles.nodeActive,
                    upcoming && isFirst && styles.nodeStartPending,
                  ]}
                >
                  {passed ? <Icon name="check" size={12} color="textOnAccent" /> : null}
                  {active ? <View style={styles.activeCore} /> : null}
                </View>
                {!isLast ? (
                  <View
                    style={[
                      styles.line,
                      { backgroundColor: passed ? colors.lime : active ? colors.cyan : colors.surfacePressed },
                    ]}
                  />
                ) : null}
              </View>

              <View style={[styles.info, !isLast && styles.infoSpaced]}>
                <AppText variant="bodyStrong" color="textPrimary">
                  {placeDetail}
                </AppText>
                {role ? (
                  <AppText variant="caption" color={active ? 'cyan' : 'textSecondary'}>
                    · {role}
                  </AppText>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
