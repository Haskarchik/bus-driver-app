import { formatClock } from './schedule';
import type {
  Assignment,
  AssignmentSnapshot,
  ChangeKind,
  DispatcherChange,
  FieldDiff,
} from './types';

export function snapshotOf(a: Assignment): AssignmentSnapshot {
  return {
    start: { ...a.start },
    end: { ...a.end },
    bus: { ...a.bus },
    passengers: a.passengers,
    route: a.route.map((s) => ({ ...s })),
    status: a.status,
  };
}

const busLabel = (s: AssignmentSnapshot) => `${s.bus.plate} · ${s.bus.seats}`;
const routeLabel = (s: AssignmentSnapshot) => s.route.map((r) => `${r.time} ${r.stop}`).join(' → ');

/** Human-comparable diff between two versions of an assignment. */
export function diffSnapshots(before: AssignmentSnapshot, after: AssignmentSnapshot): FieldDiff[] {
  const diffs: FieldDiff[] = [];
  const push = (field: FieldDiff['field'], b: string, a: string) => {
    if (b !== a) diffs.push({ field, before: b, after: a });
  };
  push('status', before.status, after.status);
  push('startTime', formatClock(before.start.time), formatClock(after.start.time));
  push('startPlace', before.start.place, after.start.place);
  push('endTime', formatClock(before.end.time), formatClock(after.end.time));
  push('endPlace', before.end.place, after.end.place);
  push('bus', busLabel(before), busLabel(after));
  push('passengers', String(before.passengers), String(after.passengers));
  // Route time shifts are already conveyed by start/end time; flag only stop list changes.
  const stopsBefore = before.route.map((r) => r.stop).join('|');
  const stopsAfter = after.route.map((r) => r.stop).join('|');
  if (stopsBefore !== stopsAfter) push('route', routeLabel(before), routeLabel(after));
  return diffs;
}

interface ApplyChangeInput {
  id: string;
  kind: ChangeKind;
  reason: string;
  receivedAt: string;
}

/**
 * Applies a dispatcher update. If a previous change is still unacknowledged,
 * the diff is computed against the last version the driver actually confirmed.
 */
export function applyDispatcherChange(
  current: Assignment,
  updated: Assignment,
  meta: ApplyChangeInput,
): Assignment {
  const baseline = meta.kind === 'added' ? null : current.pendingChange?.baseline ?? snapshotOf(current);
  const change: DispatcherChange = {
    ...meta,
    baseline,
    diffs: baseline ? diffSnapshots(baseline, snapshotOf(updated)) : [],
    acknowledgedAt: null,
  };
  return { ...updated, updatedAt: meta.receivedAt, pendingChange: change };
}

export function acknowledgeChange(a: Assignment, at: string): Assignment {
  if (!a.pendingChange) return a;
  return {
    ...a,
    pendingChange: null,
    changeHistory: [{ ...a.pendingChange, acknowledgedAt: at }, ...a.changeHistory],
  };
}
