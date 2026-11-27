import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { DevBadgeButton } from '@/components/DevBadgeButton';
import { Badge, ConfirmDialog, EmptyState, Screen, ScreenHeader } from '@/components/ui';
import { operatorTodayKey } from '@/domain/schedule';
import { isActiveStatus } from '@/domain/statusMachine';
import { ChangeDiffCard } from '@/features/assignments/ChangeDiffCard';
import { STATUS_TONE } from '@/features/assignments/formatters';
import { NavigatorSheet, type NavigationTarget } from '@/features/assignments/NavigatorSheet';
import { QuickActions } from '@/features/assignments/QuickActions';
import { ReportedIssuesList } from '@/features/assignments/ReportedIssuesList';
import { RouteMap } from '@/features/assignments/RouteMap';
import { RoutePreviewMap } from '@/features/assignments/RoutePreviewMap';
import { RouteTimeline } from '@/features/assignments/RouteTimeline';
import { StatusActionBar } from '@/features/assignments/StatusActionBar';
import { StatusStepper } from '@/features/assignments/StatusStepper';
import { TripOverviewCard } from '@/features/assignments/TripOverviewCard';
import { DISPATCH_PHONE, useAssignmentActions } from '@/features/assignments/useAssignmentActions';
import { DebugSheet } from '@/features/debug/DebugSheet';
import { ReportIssueSheet } from '@/features/issues/ReportIssueSheet';
import { useAssignmentsStore } from '@/store/assignmentsStore';
import { spacing, useResponsive } from '@/theme';

export default function AssignmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const { gutter } = useResponsive();

  const assignments = useAssignmentsStore((s) => s.assignments);
  const assignment = assignments.find((a) => a.id === id);
  const todayKey = useMemo(() => operatorTodayKey(Date.now(), assignments), [assignments]);

  const [issueOpen, setIssueOpen] = useState(false);
  const [debugOpen, setDebugOpen] = useState(false);
  const [customNavTarget, setCustomNavTarget] = useState<NavigationTarget | null>(null);

  const actions = useAssignmentActions(assignment);

  if (!assignment) {
    return (
      <Screen>
        <ScreenHeader title={id?.toUpperCase() ?? ''} onBack={() => router.back()} backLabel={t('common.back')} />
        <EmptyState title={t('detail.notFound')} body="" />
      </Screen>
    );
  }

  const active = isActiveStatus(assignment.status);
  const headerTitle = `${assignment.id.toUpperCase()} · ${t(`type.${assignment.type}`)}`;

  const defaultNavTarget: NavigationTarget = active
    ? { destination: assignment.status === 'in_progress' ? assignment.end.place : assignment.start.place }
    : {
        origin: assignment.start.place,
        destination: assignment.end.place,
        waypoints: assignment.route.length > 2 ? assignment.route.slice(1, -1).map((s) => s.stop) : [],
      };

  const openNavWith = (target?: NavigationTarget) => {
    setCustomNavTarget(target ?? null);
    actions.openNavigators();
  };

  const headerRight = (
    <View style={styles.headerRight}>
      {assignment.pendingChange ? (
        <Badge label={t('detail.schedChange')} tone="amber" />
      ) : (
        <Badge label={t(`statusShort.${assignment.status}`)} tone={STATUS_TONE[assignment.status]} />
      )}
      <DevBadgeButton onPress={() => setDebugOpen(true)} compact />
    </View>
  );

  return (
    <Screen footer={<StatusActionBar assignment={assignment} onAdvance={actions.handleAdvance} />}>
      <ScreenHeader
        title={headerTitle}
        onBack={() => router.back()}
        backLabel={t('common.back')}
        right={headerRight}
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingHorizontal: gutter }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Dispatcher Change Diff always takes top priority */}
        {assignment.pendingChange ? (
          <ChangeDiffCard change={assignment.pendingChange} onAcknowledge={actions.handleAcknowledge} />
        ) : null}

        {active ? (
          /* Active cockpit layout: Hero Map + Navigators -> Quick Actions -> Stepper -> Stops -> Overview */
          <>
            <RouteMap assignment={assignment} onOpenNavigators={() => openNavWith()} />
            <QuickActions
              hideTitle
              onNavigate={() => openNavWith()}
              onCall={actions.openCall}
              onReport={() => setIssueOpen(true)}
            />
            <StatusStepper assignment={assignment} onStepBack={actions.openRevert} />
            <RouteTimeline assignment={assignment} />
            <TripOverviewCard assignment={assignment} todayKey={todayKey} />
            <ReportedIssuesList issues={assignment.issues} />
          </>
        ) : (
          /* Pre-trip / completed layout: Overview -> Full Route Map Preview -> Quick Actions -> Stops -> Issues -> Stepper */
          <>
            <TripOverviewCard assignment={assignment} todayKey={todayKey} />
            <RoutePreviewMap assignment={assignment} onOpenNavigators={openNavWith} />
            <QuickActions
              onNavigate={() => openNavWith()}
              onCall={actions.openCall}
              onReport={() => setIssueOpen(true)}
            />
            <RouteTimeline assignment={assignment} />
            <ReportedIssuesList issues={assignment.issues} />
            {assignment.status !== 'cancelled' ? (
              <StatusStepper assignment={assignment} onStepBack={actions.openRevert} />
            ) : null}
          </>
        )}
      </ScrollView>

      {/* Bottom Sheets */}
      <NavigatorSheet
        visible={actions.navigatorOpen}
        target={customNavTarget ?? defaultNavTarget}
        onClose={actions.closeNavigators}
      />
      <ReportIssueSheet visible={issueOpen} assignment={assignment} onClose={() => setIssueOpen(false)} />
      <DebugSheet visible={debugOpen} onClose={() => setDebugOpen(false)} />

      {/* Start Assignment Confirmation Alert */}
      <ConfirmDialog
        visible={actions.boundaryConfirm === 'start'}
        icon="bus"
        iconColor="lime"
        title={t('dialogs.startTitle')}
        message={t('dialogs.startBody', {
          place: `**${assignment.start.place}**`,
          plate: `**${assignment.bus.plate}**`,
          client: `**${assignment.client}**`,
        })}
        confirmLabel={t('dialogs.startConfirm')}
        cancelLabel={t('common.cancel')}
        onConfirm={actions.confirmBoundary}
        onCancel={actions.dismissBoundary}
      />

      {/* Complete Assignment Confirmation Alert */}
      <ConfirmDialog
        visible={actions.boundaryConfirm === 'complete'}
        icon="checkCircle"
        iconColor="lime"
        title={t('dialogs.completeTitle')}
        message={t('dialogs.completeBody', {
          passengers: `**${assignment.passengers}**`,
          place: `**${assignment.end.place}**`,
        })}
        confirmLabel={t('dialogs.completeConfirm')}
        cancelLabel={t('common.cancel')}
        onConfirm={actions.confirmBoundary}
        onCancel={actions.dismissBoundary}
      />

      {/* Conflict Modal: Another Trip Active */}
      <ConfirmDialog
        visible={Boolean(actions.conflictTrip)}
        icon="warning"
        iconColor="amber"
        title={t('dialogs.activeTitle')}
        message={
          actions.conflictTrip
            ? t('dialogs.activeBody', {
                id: `**${actions.conflictTrip.id.toUpperCase()}**`,
                client: actions.conflictTrip.client,
              })
            : ''
        }
        confirmLabel={t('dialogs.activeGo')}
        cancelLabel={t('common.cancel')}
        onConfirm={actions.goToConflict}
        onCancel={actions.dismissConflict}
      />

      {/* Revert Status Dialog */}
      <ConfirmDialog
        visible={actions.revertOpen && Boolean(actions.prevStatus)}
        title={t('dialogs.revertTitle')}
        titleIcon="undo"
        message={
          actions.prevStatus
            ? t('dialogs.revertBody', {
                id: assignment.id.toUpperCase(),
                from: `**${t(`status.${assignment.status}`)}**`,
                to: `**${t(`status.${actions.prevStatus}`)}**`,
              })
            : ''
        }
        confirmLabel={t('common.confirm')}
        cancelLabel={t('common.cancel')}
        onConfirm={actions.confirmRevert}
        onCancel={actions.closeRevert}
      />

      {/* Call Dispatch Dialog */}
      <ConfirmDialog
        visible={actions.callOpen}
        title={t('dialogs.callTitle')}
        message={t('dialogs.callBody', { phone: `**${DISPATCH_PHONE}**` })}
        confirmLabel={t('dialogs.call')}
        cancelLabel={t('common.cancel')}
        onConfirm={actions.confirmCall}
        onCancel={actions.closeCall}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  scroll: { paddingTop: spacing.sm, paddingBottom: spacing.xxxl, gap: spacing.md },
});
