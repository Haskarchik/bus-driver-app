import { loadSeedSchedule } from '@/data/loadSeed';
import { acknowledgeChange } from '../changes';
import { runScenario } from '../dispatcherScenarios';
import {
  filterByTab,
  findActive,
  groupByDay,
  isOvernight,
  operatorTodayKey,
  overnightDays,
  relativeDay,
} from '../schedule';
import { advance, canAdvance, revert } from '../statusMachine';
import { parseWallClock, shiftClock, shiftIsoMinutes } from '../time';
import type { Assignment } from '../types';

// 2026-11-27 12:00 at +01:00
const NOW = Date.UTC(2026, 10, 27, 11, 0);
const at = '2026-11-27T12:00:00+01:00';

const fresh = () => loadSeedSchedule(NOW).assignments;
const byId = (list: Assignment[], id: string) => list.find((a) => a.id === id)!;

describe('time helpers', () => {
  it('reads operator wall-clock independent of device timezone', () => {
    const wc = parseWallClock('2026-12-02T05:20:00+01:00');
    expect(wc.time).toBe('05:20');
    expect(wc.dateKey).toBe('2026-12-02');
    expect(wc.instant).toBe(Date.UTC(2026, 11, 2, 4, 20));
  });

  it('shifts across midnight keeping the offset', () => {
    expect(shiftIsoMinutes('2026-12-02T23:50:00+01:00', 20)).toBe('2026-12-03T00:10:00+01:00');
    expect(shiftClock('00:05', -15)).toBe('23:50');
  });
});

describe('seed loading', () => {
  it('re-bases the brief sample day onto operator "today"', () => {
    const list = fresh();
    expect(byId(list, 'asg-1042').start.time).toBe('2026-11-27T05:20:00+01:00');
    expect(operatorTodayKey(NOW, list)).toBe('2026-11-27');
  });
});

describe('schedule grouping', () => {
  it('groups by start day and orders by start time', () => {
    const groups = groupByDay(filterByTab(fresh(), 'upcoming'));
    expect(groups.map((g) => g.dateKey)).toEqual(['2026-11-27', '2026-11-28', '2026-11-29']);
    expect(groups[0].items.map((a) => a.id)).toEqual(['asg-1042', 'asg-1047', 'asg-1051']);
  });

  it('keeps an after-midnight trip in the day it starts and flags it overnight', () => {
    const night = byId(fresh(), 'asg-1051');
    expect(isOvernight(night)).toBe(true);
    expect(overnightDays(night)).toBe(1);
  });

  it('labels relative days', () => {
    expect(relativeDay('2026-11-27', '2026-11-27')).toBe('today');
    expect(relativeDay('2026-11-28', '2026-11-27')).toBe('tomorrow');
    expect(relativeDay('2026-11-30', '2026-11-27')).toBeNull();
  });

  it('separates completed history from upcoming work', () => {
    expect(filterByTab(fresh(), 'completed').map((a) => a.id)).toEqual(['asg-1035']);
  });
});

describe('status machine', () => {
  it('walks the full lifecycle and logs timestamps', () => {
    let list = fresh();
    let a = byId(list, 'asg-1042');
    for (const expected of ['en_route', 'arrived_at_pickup', 'in_progress', 'completed']) {
      a = advance(a, list, at);
      list = list.map((x) => (x.id === a.id ? a : x));
      expect(a.status).toBe(expected);
    }
    expect(a.statusLog.map((e) => e.status)).toEqual([
      'not_started',
      'en_route',
      'arrived_at_pickup',
      'in_progress',
      'completed',
    ]);
    expect(canAdvance(a, list)).toEqual({ ok: false, reason: 'terminal' });
  });

  it('reverts one step and drops the log entry', () => {
    const list = fresh();
    const started = advance(byId(list, 'asg-1042'), list, at);
    const back = revert(started);
    expect(back.status).toBe('not_started');
    expect(back.statusLog).toHaveLength(1);
  });

  it('blocks starting a second trip while one is active', () => {
    let list = fresh();
    const active = advance(byId(list, 'asg-1042'), list, at);
    list = list.map((x) => (x.id === active.id ? active : x));
    expect(findActive(list)?.id).toBe('asg-1042');
    expect(canAdvance(byId(list, 'asg-1047'), list)).toEqual({
      ok: false,
      reason: 'another_active',
      activeId: 'asg-1042',
    });
  });
});

describe('dispatcher changes', () => {
  it('produces a before/after diff and blocks status until acknowledged', () => {
    const result = runScenario('shiftTimeAndPlatform', fresh(), NOW)!;
    const changed = byId(result.assignments, result.targetId);
    expect(result.targetId).toBe('asg-1042');
    expect(changed.pendingChange?.diffs).toEqual(
      expect.arrayContaining([
        { field: 'startTime', before: '05:20', after: '05:05' },
        { field: 'startPlace', before: 'Central Bus Station, Platform 4', after: 'Central Bus Station, Platform 7' },
      ]),
    );
    expect(canAdvance(changed, result.assignments)).toEqual({ ok: false, reason: 'pending_change' });

    const acked = acknowledgeChange(changed, at);
    expect(acked.pendingChange).toBeNull();
    expect(acked.changeHistory[0].acknowledgedAt).toBe(at);
    expect(canAdvance(acked, result.assignments).ok).toBe(true);
  });

  it('diffs stacked changes against the last acknowledged version', () => {
    const first = runScenario('shiftTimeAndPlatform', fresh(), NOW)!;
    const second = runScenario('swapBus', first.assignments, NOW + 1)!;
    const fields = byId(second.assignments, 'asg-1042').pendingChange!.diffs.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['startTime', 'startPlace', 'bus']));
  });

  it('cancels the latest upcoming trip and keeps it visible until acknowledged', () => {
    const result = runScenario('cancelUpcoming', fresh(), NOW)!;
    const cancelled = byId(result.assignments, result.targetId);
    expect(cancelled.status).toBe('cancelled');
    expect(filterByTab(result.assignments, 'upcoming')).toContain(cancelled);
    const acked = acknowledgeChange(cancelled, at);
    expect(filterByTab([acked], 'completed')).toContain(acked);
  });

  it('adds an urgent shuttle that needs confirmation', () => {
    const result = runScenario('addUrgentShuttle', fresh(), NOW);
    const added = byId(result!.assignments, result!.targetId);
    expect(added.pendingChange?.kind).toBe('added');
    expect(added.start.time).toBe('2026-11-27T13:30:00+01:00');
  });
});
