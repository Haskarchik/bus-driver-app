import { BlurView } from 'expo-blur';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { radii, spacing, useResponsive, useTheme } from '@/theme';
import { AppText, EmphasisText } from './AppText';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  icon?: IconName;
  iconColor?: 'amber' | 'red' | 'lime' | 'limeText';
  titleIcon?: IconName;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  icon,
  iconColor = 'amber',
  titleIcon,
}: ConfirmDialogProps) {
  const { contentWidth } = useResponsive();
  const { colors, shadows, isDark } = useTheme();
  const resolvedIconColor = iconColor === 'lime' ? 'limeText' : iconColor;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={styles.root}>
        <BlurView intensity={30} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} onPress={onCancel} />
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={[
            styles.card,
            shadows.card,
            {
              backgroundColor: colors.surfaceFloating,
              borderColor: colors.borderStrong,
              width: Math.min(contentWidth - spacing.xxxl * 2, 340),
            },
          ]}
        >
          {icon ? (
            <View style={styles.icon}>
              <Icon name={icon} size={44} color={resolvedIconColor} />
            </View>
          ) : null}
          <View style={styles.titleRow}>
            <AppText variant="h2" align="center">
              {title}
            </AppText>
            {titleIcon ? <Icon name={titleIcon} size={22} color="textPrimary" /> : null}
          </View>
          <EmphasisText variant="body" color="textSecondary" align="center">
            {message}
          </EmphasisText>
          <View style={styles.actions}>
            <Button label={confirmLabel} onPress={onConfirm} haptic />
            <Button label={cancelLabel} onPress={onCancel} variant="secondary" />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: radii.sheet, borderWidth: 1, padding: spacing.xl, gap: spacing.md },
  icon: { alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
});
