import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Icon, PressableScale } from '@/components/ui';
import type { ChangeKind } from '@/domain/types';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { radii, spacing, useResponsive, useTheme, useThemedStyles, type ColorToken } from '@/theme';

const BANNER_TTL_MS = 8500;

export function PushBannerHost() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { contentWidth, gutter } = useResponsive();
  const { colors, shadows } = useTheme();

  const styles = useThemedStyles((c, s) => ({
    host: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 100 },
    wrap: { maxWidth: 460 },
    card: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.md,
      backgroundColor: c.surfaceFloating,
      borderRadius: radii.card,
      borderWidth: 1.5,
      padding: spacing.md,
      ...s.card,
    },
    appBadge: {
      width: 38,
      height: 38,
      borderRadius: 10,
      backgroundColor: c.screen,
      borderWidth: 1,
      borderColor: c.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    content: { flex: 1, gap: 3 },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    flex: { flex: 1 },
    ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  }));

  const banner = useUiStore((s) => s.pushBanner);
  const hide = useUiStore((s) => s.hidePushBanner);
  const session = useAuthStore((s) => s.session);

  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!banner) return;
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, friction: 8, tension: 70, useNativeDriver: Platform.OS !== 'web' }).start();
    const timer = setTimeout(() => hide(banner.id), BANNER_TTL_MS);
    return () => clearTimeout(timer);
  }, [anim, banner, hide]);

  if (!banner) return null;

  const kindTheme: Record<ChangeKind, { border: string; accent: ColorToken; glow?: object }> = {
    updated: { border: colors.amber, accent: 'amber', glow: shadows.amberGlow },
    added: { border: colors.lime, accent: 'limeText', glow: shadows.limeGlow },
    cancelled: { border: colors.red, accent: 'red' },
  };
  const theme = kindTheme[banner.kind];

  const handleOpen = () => {
    const id = banner.assignmentId;
    hide(banner.id);
    if (!session) {
      router.replace('/login');
      return;
    }
    router.push({ pathname: '/assignment/[id]', params: { id } });
  };

  return (
    <View pointerEvents="box-none" style={[styles.host, { top: Math.max(insets.top, spacing.sm) + spacing.xs }]}>
      <Animated.View
        accessibilityRole="alert"
        accessibilityLiveRegion="assertive"
        style={[
          styles.wrap,
          {
            width: contentWidth - gutter * 2,
            opacity: anim,
            transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-90, 0] }) }],
          },
        ]}
      >
        <PressableScale
          onPress={handleOpen}
          haptic
          accessibilityLabel={`${banner.title}. ${banner.body}. ${t('push.tapToOpen')}`}
          style={[styles.card, { borderColor: theme.border }, theme.glow]}
        >
          <View style={styles.appBadge}>
            <AppText variant="caption" bold color="limeText">
              49x
            </AppText>
          </View>

          <View style={styles.content}>
            <View style={styles.metaRow}>
              <Icon name="bell" size={13} color={theme.accent} />
              <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.flex}>
                {t('push.sender')}
              </AppText>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  hide(banner.id);
                }}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={t('common.close')}
              >
                <Icon name="close" size={16} color="textTertiary" />
              </Pressable>
            </View>

            <AppText variant="bodyStrong" color="textPrimary" numberOfLines={1}>
              {banner.title}
            </AppText>

            <AppText variant="label" color="textSecondary" numberOfLines={2}>
              {banner.body}
            </AppText>

            <View style={styles.ctaRow}>
              <AppText variant="caption" bold color={theme.accent}>
                {t('push.tapToOpen')}
              </AppText>
              <Icon name="forward" size={13} color={theme.accent} />
            </View>
          </View>
        </PressableScale>
      </Animated.View>
    </View>
  );
}
