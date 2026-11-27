import { STATUS_FLOW, type Assignment, type AssignmentStatus, type FlowStatus } from './types';

const ACTIVE: ReadonlySet<AssignmentStatus> = new Set(['en_route', 'arrived_at_pickup', 'in_progress']);

export const isActiveStatus = (status: AssignmentStatus): boolean => ACTIVE.has(status);

export const isTerminalStatus = (status: AssignmentStatus): boolean =>
  status === 'completed' || status === 'cancelled';

export function nextStatus(status: AssignmentStatus): FlowStatus | null {
  if (status === 'cancelled') return null;
  const i = STATUS_FLOW.indexOf(status);
  return i >= 0 && i < STATUS_FLOW.length - 1 ? STATUS_FLOW[i + 1] : null;
}

export function previousStatus(status: AssignmentStatus): FlowStatus | null {
  if (status === 'cancelled') return null;
  const i = STATUS_FLOW.indexOf(status);
  return i > 0 ? STATUS_FLOW[i - 1] : null;
}

export function statusIndex(status: AssignmentStatus): number {
  return status === 'cancelled' ? -1 : STATUS_FLOW.indexOf(status);
}

export type AdvanceBlock =
  | { reason: 'terminal' }
  | { reason: 'pending_change' }
  | { reason: 'another_active'; activeId: string };

export type AdvanceCheck = { ok: true; next: FlowStatus } | ({ ok: false } & AdvanceBlock);

/**
 * Business rules for moving an assignment forward:
 * 1. Terminal assignments cannot move.
 * 2. Unacknowledged dispatcher changes must be acknowledged first.
 * 3. Only one assignment can be active at a time.
 */
export function canAdvance(assignment: Assignment, all: readonly Assignment[]): AdvanceCheck {
  const next = nextStatus(assignment.status);
  if (!next) return { ok: false, reason: 'terminal' };
  if (assignment.pendingChange) return { ok: false, reason: 'pending_change' };
  if (assignment.status === 'not_started') {
    const active = all.find((a) => a.id !== assignment.id && isActiveStatus(a.status));
    if (active) return { ok: false, reason: 'another_active', activeId: active.id };
  }
  return { ok: true, next };
}

export function advance(assignment: Assignment, all: readonly Assignment[], at: string): Assignment {
  const check = canAdvance(assignment, all);
  if (!check.ok) throw new Error(`Cannot advance ${assignment.id}: ${check.reason}`);
  return {
    ...assignment,
    status: check.next,
    statusLog: [...assignment.statusLog, { status: check.next, at }],
  };
}

export function canRevert(assignment: Assignment): boolean {
  return previousStatus(assignment.status) !== null;
}

/** Step back one status (undo / accidental tap). Drops the latest log entry. */
export function revert(assignment: Assignment): Assignment {
  const prev = previousStatus(assignment.status);
  if (!prev) throw new Error(`Cannot revert ${assignment.id} from ${assignment.status}`);
  const log = [...assignment.statusLog];
  const lastIndex = log.map((e) => e.status).lastIndexOf(assignment.status as FlowStatus);
  if (lastIndex >= 0) log.splice(lastIndex, 1);
  return { ...assignment, status: prev, statusLog: log };
}

export function reachedAt(assignment: Assignment, status: FlowStatus): string | null {
  for (let i = assignment.statusLog.length - 1; i >= 0; i--) {
    if (assignment.statusLog[i].status === status) return assignment.statusLog[i].at;
  }
  return null;
}
