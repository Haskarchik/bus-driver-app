import { operatorTodayKey } from '@/domain/schedule';
import { daysBetween, shiftIsoDays } from '@/domain/time';
import type { Assignment, Driver, Schedule } from '@/domain/types';
import seed from './seed.json';

/** The seed file is authored around the brief's sample date. */
export const SEED_ANCHOR_DATE = '2026-12-02';

type SeedAssignment = Omit<Assignment, 'statusLog' | 'pendingChange' | 'changeHistory' | 'issues'> &
  Partial<Pick<Assignment, 'statusLog'>>;

interface SeedFile {
  driver: Driver;
  assignments: SeedAssignment[];
}

function normalize(raw: SeedAssignment): Assignment {
  return {
    ...raw,
    statusLog: raw.statusLog ?? [{ status: 'not_started', at: raw.updatedAt }],
    pendingChange: null,
    changeHistory: [],
    issues: [],
  };
}

function shiftAssignment(a: Assignment, days: number): Assignment {
  if (days === 0) return a;
  return {
    ...a,
    start: { ...a.start, time: shiftIsoDays(a.start.time, days) },
    end: { ...a.end, time: shiftIsoDays(a.end.time, days) },
    updatedAt: shiftIsoDays(a.updatedAt, days),
    statusLog: a.statusLog.map((e) => ({ ...e, at: shiftIsoDays(e.at, days) })),
  };
}

/**
 * Loads the local JSON schedule. Dates are re-based so the brief's sample day is
 * always "today" — the demo stays meaningful whenever the app is opened.
 */
export function loadSeedSchedule(now: number = Date.now()): Schedule {
  const file = seed as SeedFile;
  const assignments = file.assignments.map(normalize);
  const offsetDays = daysBetween(SEED_ANCHOR_DATE, operatorTodayKey(now, assignments));
  return {
    driver: file.driver,
    assignments: assignments.map((a) => shiftAssignment(a, offsetDays)),
  };
}
