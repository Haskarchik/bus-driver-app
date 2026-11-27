import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking } from 'react-native';
import { canAdvance, previousStatus } from '@/domain/statusMachine';
import type { Assignment } from '@/domain/types';
import { useAssignmentsStore } from '@/store/assignmentsStore';
import { useUiStore } from '@/store/uiStore';

export const DISPATCH_PHONE = '+49 30 5550 1949';

export function dialDispatch() {
  Linking.openURL(`tel:${DISPATCH_PHONE.replace(/\s+/g, '')}`).catch(() => {});
}

type BoundaryConfirm = 'start' | 'complete' | null;

/**
 * Orchestrates driver actions on an assignment:
 * - Guards Start (not_started -> en_route) and Complete (in_progress -> completed) with confirmation alerts
 * - Handles active-trip conflict detection, step-back dialog, dispatcher acknowledgements, and navigator picker
 */
export function useAssignmentActions(assignment: Assignment | undefined) {
  const { t } = useTranslation();
  const router = useRouter();
  const advanceStatus = useAssignmentsStore((s) => s.advanceStatus);
  const revertStatus = useAssignmentsStore((s) => s.revertStatus);
  const acknowledge = useAssignmentsStore((s) => s.acknowledge);
  const assignments = useAssignmentsStore((s) => s.assignments);
  const showToast = useUiStore((s) => s.showToast);

  const [conflictId, setConflictId] = useState<string | null>(null);
  const [boundaryConfirm, setBoundaryConfirm] = useState<BoundaryConfirm>(null);
  const [revertOpen, setRevertOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [navigatorOpen, setNavigatorOpen] = useState(false);

  const conflictTrip = conflictId ? assignments.find((a) => a.id === conflictId) : undefined;
  const prevStatus = assignment ? previousStatus(assignment.status) : null;

  const commitAdvance = () => {
    if (!assignment) return;
    const res = advanceStatus(assignment.id);
    if (!res.ok) {
      if (res.reason === 'another_active') setConflictId(res.activeId);
      return;
    }
    showToast({
      message: t('toast.statusUpdated', { status: '' }).trim(),
      emphasis: t(`status.${res.next}`),
      action: {
        label: t('toast.undo'),
        onPress: () => revertStatus(assignment.id),
      },
    });
  };

  const handleAdvance = () => {
    if (!assignment) return;
    const check = canAdvance(assignment, assignments);
    if (!check.ok) {
      if (check.reason === 'another_active') setConflictId(check.activeId);
      return;
    }
    if (assignment.status === 'not_started') {
      setBoundaryConfirm('start');
      return;
    }
    if (assignment.status === 'in_progress') {
      setBoundaryConfirm('complete');
      return;
    }
    commitAdvance();
  };

  const confirmBoundary = () => {
    setBoundaryConfirm(null);
    commitAdvance();
  };

  const handleConfirmRevert = () => {
    if (!assignment) return;
    revertStatus(assignment.id);
    setRevertOpen(false);
  };

  const handleAcknowledge = () => {
    if (!assignment) return;
    acknowledge(assignment.id);
    showToast({ message: t('toast.acknowledged') });
  };

  const goToConflict = () => {
    if (!conflictId) return;
    const target = conflictId;
    setConflictId(null);
    router.replace({ pathname: '/assignment/[id]', params: { id: target } });
  };

  return {
    conflictTrip,
    dismissConflict: () => setConflictId(null),
    goToConflict,
    boundaryConfirm,
    dismissBoundary: () => setBoundaryConfirm(null),
    confirmBoundary,
    revertOpen,
    prevStatus,
    openRevert: () => setRevertOpen(true),
    closeRevert: () => setRevertOpen(false),
    confirmRevert: handleConfirmRevert,
    callOpen,
    openCall: () => setCallOpen(true),
    closeCall: () => setCallOpen(false),
    confirmCall: () => {
      setCallOpen(false);
      dialDispatch();
    },
    navigatorOpen,
    openNavigators: () => setNavigatorOpen(true),
    closeNavigators: () => setNavigatorOpen(false),
    handleAdvance,
    handleAcknowledge,
  };
}
