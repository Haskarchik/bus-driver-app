import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Icon, PressableScale, type IconName } from '@/components/ui';
import { durationMinutes } from '@/domain/schedule';
import type { Assignment } from '@/domain/types';
import { InteractiveMapCanvas } from '@/features/maps/InteractiveMapCanvas';
import { useRouteMapData } from '@/features/maps/useRouteMapData';
import { pluralKey } from '@/i18n';
import { radii, spacing, useThemedStyles } from '@/theme';
import { launchNavigator, type NavigatorApp, type NavigationTarget } from './NavigatorSheet';

interface RoutePreviewMapProps {
  assignment: Assignment;
  onOpenNavigators: (target: NavigationTarget) => void;
}

const QUICK_NAVS: { id: NavigatorApp; label: string; icon: IconName }[] = [
  { id: 'google', label: 'Google', icon: 'googleMaps' },
  { id: 'apple', label: 'Apple', icon: 'apple' },
  { id: 'waze', label: 'Waze', icon: 'waze' },
];

export function RoutePreviewMap({ assignment, onOpenNavigators }: RoutePreviewMapProps) {
  const { t, i18n } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [recenterTick, setRecenterTick] = useState(0);

  const styles = useThemedStyles((colors, shadows) => ({
    section: { gap: spacing.sm },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    mapCard: {
      borderRadius: radii.card,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.mapBase,
    },
    hud: {
      position: 'absolute',
      left: spacing.sm,
      right: spacing.sm,
      bottom: spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.xs,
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
      width: 32,
      height: 32,
      borderRadius: 16,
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

  const { stops, polyline } = useRouteMapData(assignment, false);

  const fullRouteTarget = useMemo<NavigationTarget>(() => {
    const middleStops = assignment.route.length > 2 ? assignment.route.slice(1, -1).map((s) => s.stop) : [];
    return {
      origin: assignment.start.place,
      destination: assignment.end.place,
      waypoints: middleStops,
    };
  }, [assignment.end.place, assignment.route, assignment.start.place]);

  const stopsCount = t(pluralKey('common.stops', stops.length, i18n.language), { n: stops.length });
  const mins = durationMinutes(assignment);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <AppText variant="label" color="textSecondary">
          {t('detail.routeMapPreview')}
        </AppText>
        <AppText variant="caption" color="textTertiary" tabular>
          {stopsCount} · {t('detail.duration', { n: mins })}
        </AppText>
      </View>

      <View style={[styles.mapCard, { height: expanded ? 400 : 280 }]}>
        <InteractiveMapCanvas
          stops={stops}
          polyline={polyline}
          busPosition={null}
          showTooltips
          recenterTrigger={recenterTick}
          topPadding={34}
          bottomPadding={72}
        />

        <View style={styles.hud} pointerEvents="box-none">
          <View style={styles.navPills}>
            {QUICK_NAVS.map((nav) => (
              <PressableScale
                key={nav.id}
                haptic
                onPress={() => launchNavigator(nav.id, fullRouteTarget)}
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
              <Icon name="compass" size={16} color="cyan" />
            </PressableScale>
            <PressableScale
              haptic
              onPress={() => onOpenNavigators(fullRouteTarget)}
              accessibilityLabel={t('detail.navigators.title')}
              style={styles.iconBtn}
            >
              <Icon name="navigate" size={16} color="limeText" />
            </PressableScale>
            <PressableScale
              haptic
              onPress={() => setExpanded((v) => !v)}
              accessibilityLabel={expanded ? t('detail.mapCollapse') : t('detail.mapExpand')}
              style={styles.iconBtn}
            >
              <Icon name={expanded ? 'collapse' : 'expand'} size={16} color="textPrimary" />
            </PressableScale>
          </View>
        </View>

        <View style={styles.attrib} pointerEvents="none">
          <AppText variant="caption" color="textTertiary" style={styles.attribText}>
            © Esri · OSM
          </AppText>
        </View>
      </View>
    </View>
  );
}
