import { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Icon, PressableScale, type IconName } from '@/components/ui';
import { routeProgress } from '@/domain/schedule';
import type { Assignment } from '@/domain/types';
import { InteractiveMapCanvas } from '@/features/maps/InteractiveMapCanvas';
import { useRouteMapData } from '@/features/maps/useRouteMapData';
import { radii, spacing, useResponsive, useThemedStyles } from '@/theme';
import { launchNavigator, type NavigatorApp } from './NavigatorSheet';

interface RouteMapProps {
  assignment: Assignment;
  onOpenNavigators: () => void;
}

const QUICK_NAVS: { id: NavigatorApp; label: string; icon: IconName }[] = [
  { id: 'google', label: 'Google', icon: 'googleMaps' },
  { id: 'apple', label: 'Apple', icon: 'apple' },
  { id: 'waze', label: 'Waze', icon: 'waze' },
];

export function RouteMap({ assignment, onOpenNavigators }: RouteMapProps) {
  const { t } = useTranslation();
  const { height } = useResponsive();
  const [expanded, setExpanded] = useState(false);
  const [recenterTick, setRecenterTick] = useState(0);

  const styles = useThemedStyles((colors, shadows) => ({
    container: {
      borderRadius: radii.card,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.mapBase,
    },
    callout: {
      position: 'absolute',
      top: spacing.md,
      left: spacing.md,
      right: spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.surfaceFloating,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      ...shadows.card,
    },
    turnIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
    calloutText: { flex: 1, gap: 2 },
    bottomHud: {
      position: 'absolute',
      left: spacing.md,
      right: spacing.md,
      bottom: spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    navPills: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 },
    navPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.surfaceFloating,
      borderRadius: radii.pill,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      paddingHorizontal: 9,
      minHeight: 32,
      ...shadows.card,
    },
    rightControls: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    iconBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.surfaceFloating,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
      ...shadows.card,
    },
    attrib: { position: 'absolute', right: 8, bottom: 2, opacity: 0.6 },
    attribText: { fontSize: 9, lineHeight: 11 },
  }));

  const { stops, polyline, busPosition } = useRouteMapData(assignment, true);
  const { currentIndex } = routeProgress(assignment);
  const nextStop = assignment.route[Math.min(Math.max(currentIndex, 0), assignment.route.length - 1)];
  const destination = assignment.status === 'in_progress' ? assignment.end.place : assignment.start.place;

  const mapHeight = expanded
    ? Math.round(Math.min(Math.max(height * 0.6, 440), 540))
    : Math.round(Math.min(Math.max(height * 0.42, 330), 400));

  const turnHeadline =
    assignment.status === 'en_route' ||
    assignment.status === 'arrived_at_pickup' ||
    assignment.status === 'in_progress'
      ? t(`detail.mapTurnHint.${assignment.status}`)
      : t('detail.mapHeadingTo');

  return (
    <View
      style={[styles.container, { height: mapHeight }]}
      accessibilityLabel={nextStop ? `${nextStop.stop} ${nextStop.time}` : undefined}
    >
      <InteractiveMapCanvas
        stops={stops}
        polyline={polyline}
        busPosition={busPosition}
        recenterTrigger={recenterTick}
        topPadding={96}
        bottomPadding={74}
      />

      {nextStop ? (
        <PressableScale onPress={onOpenNavigators} style={styles.callout}>
          <View style={styles.turnIcon}>
            <Icon name="turnRight" size={26} color="limeText" />
          </View>
          <View style={styles.calloutText}>
            <AppText variant="title" color="textPrimary" numberOfLines={1}>
              {turnHeadline}
            </AppText>
            <AppText variant="label" color="cyan" tabular numberOfLines={1}>
              {t('detail.mapNext', { stop: nextStop.stop, time: nextStop.time })}
            </AppText>
          </View>
        </PressableScale>
      ) : null}

      <View style={styles.bottomHud} pointerEvents="box-none">
        <View style={styles.navPills}>
          {QUICK_NAVS.map((nav) => (
            <PressableScale
              key={nav.id}
              haptic
              onPress={() => launchNavigator(nav.id, destination)}
              accessibilityLabel={t(`detail.navigators.${nav.id}`)}
              style={styles.navPill}
            >
              <Icon
                name={nav.icon}
                size={14}
                color={nav.id === 'google' ? 'limeText' : nav.id === 'waze' ? 'cyan' : 'textPrimary'}
              />
              <AppText variant="caption" bold color="textPrimary">
                {nav.label}
              </AppText>
            </PressableScale>
          ))}
        </View>

        <View style={styles.rightControls}>
          <PressableScale
            haptic
            onPress={() => setRecenterTick((c) => c + 1)}
            accessibilityLabel={t('detail.mapRecenter')}
            style={styles.iconBtn}
          >
            <Icon name="compass" size={18} color="cyan" />
          </PressableScale>
          <PressableScale
            haptic
            onPress={() => setExpanded((v) => !v)}
            accessibilityLabel={expanded ? t('detail.mapCollapse') : t('detail.mapExpand')}
            style={styles.iconBtn}
          >
            <Icon name={expanded ? 'collapse' : 'expand'} size={18} color="textPrimary" />
          </PressableScale>
        </View>
      </View>

      <View style={styles.attrib} pointerEvents="none">
        <AppText variant="caption" color="textTertiary" style={styles.attribText}>
          © Esri · OSM
        </AppText>
      </View>
    </View>
  );
}
