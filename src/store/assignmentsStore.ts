import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { loadSeedSchedule } from '@/data/loadSeed';
import { acknowledgeChange } from '@/domain/changes';
import { runScenario, type ScenarioId } from '@/domain/dispatcherScenarios';
import { advance, canAdvance, revert, type AdvanceCheck } from '@/domain/statusMachine';
import { parseWallClock, toIsoWithOffset } from '@/domain/time';
import type { Assignment, Driver, IssueCategory } from '@/domain/types';
import { persistStorage, STORAGE_KEYS } from './storage';

export interface IssueInput {
  category: IssueCategory;
  delayMinutes: number | null;
  note: string;
}

interface AssignmentsState {
  driver: Driver;
  assignments: Assignment[];
  /** Debug: hide all assignments to demo the empty state. */
  emptyMode: boolean;

  advanceStatus: (id: string) => AdvanceCheck;
  revertStatus: (id: string) => void;
  acknowledge: (id: string) => void;
  reportIssue: (id: string, input: IssueInput) => void;
  simulate: (scenario: ScenarioId) => string | null;
  setEmptyMode: (on: boolean) => void;
  resetDemo: () => void;
}

/** Timestamps are recorded in the assignment's operator timezone. */
const stampFor = (a: Assignment, now = Date.now()) =>
  toIsoWithOffset(now, parseWallClock(a.start.time).offsetMinutes);

const initial = () => {
  const { driver, assignments } = loadSeedSchedule();
  return { driver, assignments, emptyMode: false };
};

export const useAssignmentsStore = create<AssignmentsState>()(
  persist(
    (set, get) => {
      const update = (id: string, fn: (a: Assignment) => Assignment) =>
        set((s) => ({ assignments: s.assignments.map((a) => (a.id === id ? fn(a) : a)) }));

      return {
        ...initial(),

        advanceStatus: (id) => {
          const { assignments } = get();
          const target = assignments.find((a) => a.id === id);
          if (!target) return { ok: false, reason: 'terminal' };
          const check = canAdvance(target, assignments);
          if (check.ok) update(id, (a) => advance(a, assignments, stampFor(a)));
          return check;
        },

        revertStatus: (id) => update(id, (a) => revert(a)),

        acknowledge: (id) => update(id, (a) => acknowledgeChange(a, stampFor(a))),

        reportIssue: (id, input) =>
          update(id, (a) => ({
            ...a,
            issues: [{ id: `iss-${Date.now()}`, reportedAt: stampFor(a), ...input }, ...a.issues],
          })),

        simulate: (scenario) => {
          const result = runScenario(scenario, get().assignments, Date.now());
          if (!result) return null;
          set({ assignments: result.assignments, emptyMode: false });
          return result.targetId;
        },

        setEmptyMode: (emptyMode) => set({ emptyMode }),

        resetDemo: () => set(initial()),
      };
    },
    {
      name: STORAGE_KEYS.assignments,
      storage: persistStorage,
      version: 1,
      partialize: ({ driver, assignments, emptyMode }) => ({ driver, assignments, emptyMode }),
    },
  ),
);

/** Visible list respecting the debug empty mode. */
export const selectVisibleAssignments = (s: AssignmentsState) => (s.emptyMode ? EMPTY : s.assignments);
const EMPTY: Assignment[] = [];
