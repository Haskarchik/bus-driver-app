import en from '@/i18n/locales/en';
import uk from '@/i18n/locales/uk';

const mockStorage = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStorage.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStorage.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      mockStorage.delete(key);
    }),
  },
}));

import { selectVisibleAssignments, useAssignmentsStore } from '../assignmentsStore';
import { useAuthStore } from '../authStore';
import { useSettingsStore } from '../settingsStore';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) => {
    const next = prefix ? `${prefix}.${k}` : k;
    return v && typeof v === 'object' ? collectKeys(v as Record<string, unknown>, next) : [next];
  });
}

describe('i18n parity', () => {
  it('keeps en and uk translation keys 100% aligned with non-empty strings', () => {
    const enKeys = collectKeys(en).sort();
    const ukKeys = collectKeys(uk).sort();
    expect(ukKeys).toEqual(enKeys);
  });
});

describe('persisted stores (restart survival)', () => {
  beforeEach(() => {
    mockStorage.clear();
    useAssignmentsStore.getState().resetDemo();
    useAuthStore.getState().signOut();
    useSettingsStore.getState().setLanguage('en');
    useSettingsStore.getState().setStatusControl('tap');
  });

  it('persists status updates, dispatcher change acknowledgements, and issues across rehydration', async () => {
    const store = useAssignmentsStore.getState();

    // 1. Simulate dispatcher change -> verify blocked until acknowledged
    const targetId = store.simulate('shiftTimeAndPlatform');
    expect(targetId).toBe('asg-1042');
    expect(useAssignmentsStore.getState().advanceStatus('asg-1042')).toEqual({
      ok: false,
      reason: 'pending_change',
    });

    // 2. Acknowledge change & advance status & report issue
    useAssignmentsStore.getState().acknowledge('asg-1042');
    expect(useAssignmentsStore.getState().advanceStatus('asg-1042')).toEqual({
      ok: true,
      next: 'en_route',
    });
    useAssignmentsStore.getState().reportIssue('asg-1042', {
      category: 'traffic_delay',
      delayMinutes: 20,
      note: 'Roadwork near station',
    });

    // Wait a tick for async persist write and capture what is on disk
    await new Promise((r) => setTimeout(r, 10));
    const savedOnDisk = mockStorage.get('49x.assignments');
    expect(savedOnDisk).toBeTruthy();

    // 3. Wipe in-memory state, put the disk snapshot back (cold restart), and rehydrate
    useAssignmentsStore.setState({ assignments: [], emptyMode: true });
    mockStorage.set('49x.assignments', savedOnDisk!);
    await useAssignmentsStore.persist.rehydrate();

    const restored = useAssignmentsStore.getState().assignments.find((a) => a.id === 'asg-1042')!;
    expect(restored.status).toBe('en_route');
    expect(restored.pendingChange).toBeNull();
    expect(restored.changeHistory).toHaveLength(1);
    expect(restored.changeHistory[0].acknowledgedAt).toBeTruthy();
    expect(restored.issues).toHaveLength(1);
    expect(restored.issues[0].delayMinutes).toBe(20);
  });

  it('supports empty schedule debug mode and clean reset', () => {
    useAssignmentsStore.getState().setEmptyMode(true);
    expect(selectVisibleAssignments(useAssignmentsStore.getState())).toHaveLength(0);

    useAssignmentsStore.getState().resetDemo();
    expect(selectVisibleAssignments(useAssignmentsStore.getState()).length).toBeGreaterThan(0);
  });

  it('persists language, theme, notification, and status control preferences', async () => {
    useSettingsStore.getState().setLanguage('uk');
    useSettingsStore.getState().setTheme('light');
    useSettingsStore.getState().setStatusControl('slide');
    useSettingsStore.getState().setNotificationsEnabled(false);
    await new Promise((r) => setTimeout(r, 10));
    const savedOnDisk = mockStorage.get('49x.settings');
    expect(savedOnDisk).toBeTruthy();

    useSettingsStore.setState({ language: 'en', theme: 'dark', statusControl: 'tap', notificationsEnabled: true });
    mockStorage.set('49x.settings', savedOnDisk!);
    await useSettingsStore.persist.rehydrate();

    expect(useSettingsStore.getState().language).toBe('uk');
    expect(useSettingsStore.getState().theme).toBe('light');
    expect(useSettingsStore.getState().statusControl).toBe('slide');
    expect(useSettingsStore.getState().notificationsEnabled).toBe(false);
  });
});
