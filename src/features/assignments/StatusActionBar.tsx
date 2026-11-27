import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Button, Icon, SlideToConfirm } from '@/components/ui';
import { formatClock } from '@/domain/schedule';
import { isActiveStatus, nextStatus, reachedAt } from '@/domain/statusMachine';
import type { Assignment } from '@/domain/types';
import { useSettingsStore } from '@/store/settingsStore';
import { radii, sizes, spacing, useThemedStyles } from '@/theme';

interface StatusActionBarProps {
  assignment: Assignment;
  onAdvance: () => void;
}

export function StatusActionBar({ assignment, onAdvance }: StatusActionBarProps) {
  const { t } = useTranslation();
  const mode = useSettingsStore((s) => s.statusControl);

  const styles = useThemedStyles((colors) => ({
    pill: { borderRadius: radii.pill },
    terminal: {
      minHeight: sizes.ctaHeight - 4,
      borderRadius: radii.pill,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      borderWidth: 1,
    },
    completed: { backgroundColor: colors.greenSoft, borderColor: colors.green },
    cancelled: { backgroundColor: colors.redSoft, borderColor: colors.red },
  }));

  if (assignment.pendingChange) {
    return (
      <Button
        label={t('detail.action.blocked')}
        disabled
        uppercase
        size="lg"
        style={styles.pill}
      />
    );
  }

  if (assignment.status === 'completed') {
    const doneAt = reachedAt(assignment, 'completed');
    return (
      <View style={[styles.terminal, styles.completed]}>
        <Icon name="checkCircle" size={22} color="green" />
        <AppText variant="bodyStrong" color="green">
          {t('detail.action.completed', { time: doneAt ? formatClock(doneAt) : '' })}
        </AppText>
      </View>
    );
  }

  if (assignment.status === 'cancelled') {
    return (
      <View style={[styles.terminal, styles.cancelled]}>
        <Icon name="cancel" size={22} color="red" />
        <AppText variant="bodyStrong" color="red">
          {t('detail.action.cancelled')}
        </AppText>
      </View>
    );
  }

  const next = nextStatus(assignment.status);
  if (!next) return null;

  const actionLabel = t(`detail.action.${assignment.status}`);
  const nextLabel = t('detail.action.next', { status: t(`status.${next}`) });
  const requireSwipe = isActiveStatus(assignment.status) || mode === 'slide';

  if (requireSwipe) {
    return (
      <SlideToConfirm
        label={actionLabel}
        hint={`${t('detail.action.slideHint')} · ${nextLabel}`}
        onConfirm={onAdvance}
      />
    );
  }

  return (
    <Button
      label={actionLabel}
      subtitle={nextLabel}
      onPress={onAdvance}
      size="lg"
      uppercase
      haptic
      style={styles.pill}
    />
  );
}
