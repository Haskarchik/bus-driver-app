import { isActiveStatus } from './statusMachine';
import { daysBetween, dateKeyAt, parseWallClock } from './time';
import type { Assignment } from './types';

export const startInstant = (a: Assignment) => parseWallClock(a.start.time).instant;

export const startDateKey = (a: Assignment) => parseWallClock(a.start.time).dateKey;

export const formatClock = (iso: string) => parseWallClock(iso).time;

/** Number of calendar days the end falls after the start (0 = same day, 1 = after midnight). */
export function overnightDays(a: Assignment): number {
  return daysBetween(parseWallClock(a.start.time).dateKey, parseWallClock(a.end.time).dateKey);
}

export const isOvernight = (a: Assignment) => overnightDays(a) > 0;

export function durationMinutes(a: Assignment): number {
  return Math.round((parseWallClock(a.end.time).instant - startInstant(a)) / 60_000);
}

/** "Today" in the operator's timezone (taken from the data, not the device). */
export function operatorTodayKey(now: number, assignments: readonly Assignment[], fallbackOffset = 60): string {
  const offset = assignments.length ? parseWallClock(assignments[0].start.time).offsetMinutes : fallbackOffset;
  return dateKeyAt(now, offset);
}

export type ScheduleTab = 'upcoming' | 'completed';

/** A cancelled assignment stays visible in "upcoming" until the driver acknowledges it. */
export function isHistory(a: Assignment): boolean {
  return a.status === 'completed' || (a.status === 'cancelled' && !a.pendingChange);
}

export function filterByTab(assignments: readonly Assignment[], tab: ScheduleTab): Assignment[] {
  return assignments.filter((a) => (tab === 'completed' ? isHistory(a) : !isHistory(a)));
}

export interface DayGroup {
  dateKey: string;
  items: Assignment[];
}

/**
 * Groups by the operator-local start date and sorts by start time.
 * An overnight trip belongs to the day it starts (how dispatch plans shifts).
 */
export function groupByDay(assignments: readonly Assignment[], order: 'asc' | 'desc' = 'asc'): DayGroup[] {
  const dir = order === 'asc' ? 1 : -1;
  const sorted = [...assignments].sort((a, b) => dir * (startInstant(a) - startInstant(b)));
  const groups = new Map<string, Assignment[]>();
  for (const a of sorted) {
    const key = startDateKey(a);
    const list = groups.get(key);
    if (list) list.push(a);
    else groups.set(key, [a]);
  }
  return [...groups.entries()].map(([dateKey, items]) => ({ dateKey, items }));
}

export type RelativeDay = 'yesterday' | 'today' | 'tomorrow' | null;

export function relativeDay(dateKey: string, todayKey: string): RelativeDay {
  switch (daysBetween(todayKey, dateKey)) {
    case -1:
      return 'yesterday';
    case 0:
      return 'today';
    case 1:
      return 'tomorrow';
    default:
      return null;
  }
}

/** The one assignment currently being driven (works across midnight). */
export function findActive(assignments: readonly Assignment[]): Assignment | undefined {
  return assignments.find((a) => isActiveStatus(a.status));
}

export const pendingChangeCount = (assignments: readonly Assignment[]) =>
  assignments.filter((a) => a.pendingChange).length;

export function isOverCapacity(a: Assignment): boolean {
  return a.passengers > a.bus.seats;
}

export interface RouteProgress {
  /** Index of the stop the driver is heading to / at; -1 before start, length after finish */
  currentIndex: number;
}

/** Maps the driver status onto the route stops for the timeline. */
export function routeProgress(a: Assignment): RouteProgress {
  const last = a.route.length - 1;
  switch (a.status) {
    case 'en_route':
    case 'arrived_at_pickup':
      return { currentIndex: 0 };
    case 'in_progress':
      return { currentIndex: Math.min(1, last) };
    case 'completed':
      return { currentIndex: last + 1 };
    default:
      return { currentIndex: -1 };
  }
}
