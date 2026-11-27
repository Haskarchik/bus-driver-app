import { Linking, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, BottomSheet, Icon, PressableScale, type IconName } from '@/components/ui';
import { radii, spacing, useThemedStyles, type ColorToken } from '@/theme';

export type NavigatorApp = 'google' | 'apple' | 'waze';

export interface NavigationTarget {
  destination: string;
  origin?: string;
  waypoints?: string[];
}

export function launchNavigator(app: NavigatorApp, target: string | NavigationTarget) {
  const cfg: NavigationTarget = typeof target === 'string' ? { destination: target } : target;
  const dest = encodeURIComponent(cfg.destination);

  let url: string;
  if (app === 'google') {
    const params = [`api=1`, `destination=${dest}`, `travelmode=driving`];
    if (cfg.origin) params.push(`origin=${encodeURIComponent(cfg.origin)}`);
    if (cfg.waypoints && cfg.waypoints.length > 0) {
      params.push(`waypoints=${encodeURIComponent(cfg.waypoints.join('|'))}`);
    }
    url = `https://www.google.com/maps/dir/?${params.join('&')}`;
  } else if (app === 'apple') {
    const saddr = cfg.origin ? `&saddr=${encodeURIComponent(cfg.origin)}` : '';
    url = `http://maps.apple.com/?daddr=${dest}${saddr}&dirflg=d`;
  } else {
    url = `https://waze.com/ul?q=${dest}&navigate=yes`;
  }

  Linking.openURL(url).catch(() => {});
}

interface NavigatorSheetProps {
  visible: boolean;
  target: NavigationTarget;
  onClose: () => void;
}

const PROVIDERS: { id: NavigatorApp; icon: IconName; accent: ColorToken }[] = [
  { id: 'google', icon: 'googleMaps', accent: 'limeText' },
  { id: 'apple', icon: 'apple', accent: 'textPrimary' },
  { id: 'waze', icon: 'waze', accent: 'cyan' },
];

export function NavigatorSheet({ visible, target, onClose }: NavigatorSheetProps) {
  const { t } = useTranslation();
  const styles = useThemedStyles((colors) => ({
    list: { gap: spacing.sm },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.surfaceRaised,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      paddingHorizontal: spacing.lg,
      minHeight: 60,
    },
    iconWrap: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    flex: { flex: 1 },
  }));

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('detail.navigators.title')}
      subtitle={t('detail.navigators.destination', { place: target.destination })}
    >
      <View style={styles.list}>
        {PROVIDERS.map((p) => (
          <PressableScale
            key={p.id}
            haptic
            onPress={() => {
              launchNavigator(p.id, target);
              onClose();
            }}
            style={styles.row}
          >
            <View style={styles.iconWrap}>
              <Icon name={p.icon} size={24} color={p.accent} />
            </View>
            <AppText variant="title" style={styles.flex}>
              {t(`detail.navigators.${p.id}`)}
            </AppText>
            <Icon name="chevronRight" size={20} color="textSecondary" />
          </PressableScale>
        ))}
      </View>
    </BottomSheet>
  );
}
