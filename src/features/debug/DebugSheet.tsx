import { Fragment, useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, BottomSheet, Button, Icon, PressableScale, Switch } from '@/components/ui';
import type { ScenarioId } from '@/domain/dispatcherScenarios';
import { buildPushCopy, clearScheduledPushes, sendAssignmentPush } from '@/features/notifications/localPush';
import { useAssignmentsStore } from '@/store/assignmentsStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { radii, spacing, useThemedStyles } from '@/theme';

interface DebugSheetProps {
  visible: boolean;
  onClose: () => void;
  onScenarioApplied?: (targetId: string) => void;
}

const SCENARIOS: { id: ScenarioId; titleKey: string; hintKey: string }[] = [
  { id: 'shiftTimeAndPlatform', titleKey: 'debug.shiftTimeAndPlatform', hintKey: 'debug.shiftTimeAndPlatformHint' },
  { id: 'swapBus', titleKey: 'debug.swapBus', hintKey: 'debug.swapBusHint' },
  { id: 'addUrgentShuttle', titleKey: 'debug.addUrgentShuttle', hintKey: 'debug.addUrgentShuttleHint' },
  { id: 'cancelUpcoming', titleKey: 'debug.cancelUpcoming', hintKey: 'debug.cancelUpcomingHint' },
];

export function DebugSheet({ visible, onClose, onScenarioApplied }: DebugSheetProps) {
  const { t } = useTranslation();
  const styles = useThemedStyles((colors) => ({
    group: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      minHeight: 60,
      gap: spacing.md,
    },
    rowText: { flex: 1, gap: 2 },
    divider: { height: 1, backgroundColor: colors.borderSubtle, marginHorizontal: spacing.lg },
    resetBtn: { borderRadius: radii.pill },
  }));

  const simulate = useAssignmentsStore((s) => s.simulate);
  const emptyMode = useAssignmentsStore((s) => s.emptyMode);
  const setEmptyMode = useAssignmentsStore((s) => s.setEmptyMode);
  const resetDemo = useAssignmentsStore((s) => s.resetDemo);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const showToast = useUiStore((s) => s.showToast);

  const [delayPush, setDelayPush] = useState(false);

  const trigger = (id: ScenarioId) => {
    const targetId = simulate(id);
    onClose();
    if (!targetId) {
      showToast({ message: t('toast.scenarioUnavailable') });
      return;
    }

    const updated = useAssignmentsStore.getState().assignments.find((a) => a.id === targetId);
    if (updated && notificationsEnabled) {
      const { title, body } = buildPushCopy(updated, t);
      const delaySeconds = delayPush ? 3 : 0;
      sendAssignmentPush({
        assignmentId: targetId,
        kind: updated.pendingChange?.kind ?? 'updated',
        title,
        body,
        delaySeconds,
      });
      if (delaySeconds > 0) {
        showToast({ message: t('push.scheduledToast', { s: delaySeconds }) });
      }
    } else {
      showToast({ message: t('toast.scenarioApplied') });
    }

    onScenarioApplied?.(targetId);
  };

  const handleReset = () => {
    clearScheduledPushes();
    useUiStore.getState().hidePushBanner();
    resetDemo();
    onClose();
    showToast({ message: t('toast.reset') });
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('debug.title')}
      footer={
        <Button
          label={t('debug.reset')}
          variant="dangerOutline"
          onPress={handleReset}
          haptic
          style={styles.resetBtn}
        />
      }
    >
      <View style={styles.group}>
        {SCENARIOS.map((s) => (
          <Fragment key={s.id}>
            <PressableScale onPress={() => trigger(s.id)} haptic style={styles.row}>
              <View style={styles.rowText}>
                <AppText variant="bodyStrong" color="textPrimary">
                  {t(s.titleKey as never)}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {t(s.hintKey as never)}
                </AppText>
              </View>
              <Icon name="chevronRight" size={20} color="textSecondary" />
            </PressableScale>
            <View style={styles.divider} />
          </Fragment>
        ))}

        <View style={styles.row}>
          <View style={styles.rowText}>
            <AppText variant="bodyStrong" color="textPrimary">
              {t('debug.delayPush')}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {t('debug.delayPushHint')}
            </AppText>
          </View>
          <Switch value={delayPush} onValueChange={setDelayPush} accessibilityLabel={t('debug.delayPush')} />
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <View style={styles.rowText}>
            <AppText variant="bodyStrong" color="textPrimary">
              {t('debug.emptyMode')}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {t('debug.emptyModeHint')}
            </AppText>
          </View>
          <Switch
            testID="empty-mode-switch"
            value={emptyMode}
            onValueChange={(v) => {
              setEmptyMode(v);
              if (v) onClose();
            }}
            accessibilityLabel={t('debug.emptyMode')}
          />
        </View>
      </View>
    </BottomSheet>
  );
}
