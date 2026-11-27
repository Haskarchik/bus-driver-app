import { applyDispatcherChange } from './changes';
import { isHistory, startInstant } from './schedule';
import { parseWallClock, shiftClock, shiftIsoMinutes, toIsoWithOffset } from './time';
import type { Assignment } from './types';

/**
 * Simulated dispatcher actions (the brief's "debug button that replaces the changed assignment").
 * Each scenario is a pure function: (assignments, now) -> new assignments + the touched id.
 */
export interface ScenarioResult {
  assignments: Assignment[];
  targetId: string;
}

export type ScenarioId = 'shiftTimeAndPlatform' | 'swapBus' | 'addUrgentShuttle' | 'cancelUpcoming';

const nowIso = (now: number, ref?: Assignment) =>
  toIsoWithOffset(now, ref ? parseWallClock(ref.start.time).offsetMinutes : 60);

const replace = (list: Assignment[], next: Assignment) => list.map((a) => (a.id === next.id ? next : a));

/** Next assignment the driver has not started yet (chronologically). */
function nextNotStarted(list: Assignment[]): Assignment | undefined {
  return [...list]
    .filter((a) => a.status === 'not_started')
    .sort((a, b) => startInstant(a) - startInstant(b))[0];
}

function changePlatform(place: string): string {
  const match = /Platform (\d+)/i.exec(place);
  if (match) return place.replace(match[0], `Platform ${Number(match[1]) + 3}`);
  return `${place.split(',')[0]}, Bay 7`;
}

function shiftTimeAndPlatform(list: Assignment[], now: number): ScenarioResult | null {
  const target = nextNotStarted(list);
  if (!target) return null;
  const minutes = -15;
  const updated: Assignment = {
    ...target,
    start: { time: shiftIsoMinutes(target.start.time, minutes), place: changePlatform(target.start.place) },
    end: { ...target.end, time: shiftIsoMinutes(target.end.time, minutes) },
    route: target.route.map((r) => ({ ...r, time: shiftClock(r.time, minutes) })),
  };
  const next = applyDispatcherChange(target, updated, {
    id: `chg-${now}`,
    kind: 'updated',
    reason: 'Pickup platform closed for maintenance. Depart 15 min earlier.',
    receivedAt: nowIso(now, target),
  });
  return { assignments: replace(list, next), targetId: target.id };
}

function swapBus(list: Assignment[], now: number): ScenarioResult | null {
  const target = nextNotStarted(list);
  if (!target) return null;
  const updated: Assignment = { ...target, bus: { plate: 'KLM-908', seats: 40, model: 'Setra S 415 H' } };
  const next = applyDispatcherChange(target, updated, {
    id: `chg-${now}`,
    kind: 'updated',
    reason: 'Original coach failed pre-trip inspection. Replacement bus assigned.',
    receivedAt: nowIso(now, target),
  });
  return { assignments: replace(list, next), targetId: target.id };
}

function addUrgentShuttle(list: Assignment[], now: number): ScenarioResult {
  const ref = list[0];
  const offset = ref ? parseWallClock(ref.start.time).offsetMinutes : 60;
  const fiveMin = 5 * 60_000;
  const start = Math.ceil((now + 90 * 60_000) / fiveMin) * fiveMin;
  const startIso = toIsoWithOffset(start, offset);
  const endIso = toIsoWithOffset(start + 45 * 60_000, offset);
  const s = parseWallClock(startIso).time;
  const receivedAt = toIsoWithOffset(now, offset);
  const id = `asg-${9000 + (list.filter((a) => a.id.startsWith('asg-9')).length + 1)}`;
  const created: Assignment = {
    id,
    type: 'shuttle',
    client: 'Riverside Hospital',
    bus: { plate: 'XYZ-777', seats: 30, model: 'MAN Lion’s City' },
    start: { time: startIso, place: 'Riverside Hospital, Main Entrance' },
    end: { time: endIso, place: 'Central Bus Station, Platform 2' },
    passengers: 24,
    route: [
      { time: s, stop: 'Riverside Hospital', coords: { lat: 48.1375, lng: 11.6012 } },
      { time: shiftClock(s, 20), stop: 'Old Town Bridge', coords: { lat: 48.1322, lng: 11.5882 } },
      { time: shiftClock(s, 45), stop: 'Central Bus Station', coords: { lat: 48.1424, lng: 11.5501 } },
    ],
    status: 'not_started',
    updatedAt: receivedAt,
    notes: 'Night-shift staff transfer. Wait at the main entrance canopy.',
    statusLog: [{ status: 'not_started', at: receivedAt }],
    pendingChange: null,
    changeHistory: [],
    issues: [],
  };
  const withChange = applyDispatcherChange(created, created, {
    id: `chg-${now}`,
    kind: 'added',
    reason: 'Urgent extra shuttle added to your shift.',
    receivedAt,
  });
  return { assignments: [...list, withChange], targetId: id };
}

function cancelUpcoming(list: Assignment[], now: number): ScenarioResult | null {
  const candidates = [...list]
    .filter((a) => a.status === 'not_started' && !isHistory(a))
    .sort((a, b) => startInstant(b) - startInstant(a));
  const target = candidates[0];
  if (!target) return null;
  const next = applyDispatcherChange(target, { ...target, status: 'cancelled' }, {
    id: `chg-${now}`,
    kind: 'cancelled',
    reason: 'Client cancelled the transfer. No action needed.',
    receivedAt: nowIso(now, target),
  });
  return { assignments: replace(list, next), targetId: target.id };
}

export function runScenario(id: ScenarioId, list: Assignment[], now: number): ScenarioResult | null {
  switch (id) {
    case 'shiftTimeAndPlatform':
      return shiftTimeAndPlatform(list, now);
    case 'swapBus':
      return swapBus(list, now);
    case 'addUrgentShuttle':
      return addUrgentShuttle(list, now);
    case 'cancelUpcoming':
      return cancelUpcoming(list, now);
  }
}
