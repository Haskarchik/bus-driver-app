/**
 * Timezone-safe helpers.
 *
 * Assignment times are ISO strings carrying the operator's UTC offset
 * (e.g. `2026-12-02T05:20:00+01:00`). Drivers must see the operator's wall-clock
 * time regardless of the device timezone, so we read the wall-clock parts
 * straight from the string and only use absolute instants for ordering.
 */

const ISO_RE =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?(Z|[+-]\d{2}:?\d{2})$/;

export interface WallClock {
  /** YYYY-MM-DD in operator time */
  dateKey: string;
  /** HH:mm in operator time */
  time: string;
  /** Offset from UTC in minutes */
  offsetMinutes: number;
  /** Absolute epoch milliseconds */
  instant: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

function parseOffset(raw: string): number {
  if (raw === 'Z') return 0;
  const sign = raw.startsWith('-') ? -1 : 1;
  const digits = raw.slice(1).replace(':', '');
  return sign * (Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2, 4)));
}

function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? '-' : '+';
  const abs = Math.abs(minutes);
  return `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

export function parseWallClock(iso: string): WallClock {
  const m = ISO_RE.exec(iso);
  if (!m) throw new Error(`Invalid ISO timestamp: ${iso}`);
  const [, y, mo, d, h, mi, s = '00', off] = m;
  const offsetMinutes = parseOffset(off);
  const utcAsLocal = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s);
  return {
    dateKey: `${y}-${mo}-${d}`,
    time: `${h}:${mi}`,
    offsetMinutes,
    instant: utcAsLocal - offsetMinutes * 60_000,
  };
}

/** Builds an ISO string for an absolute instant, expressed in the given offset. */
export function toIsoWithOffset(instant: number, offsetMinutes: number): string {
  const local = new Date(instant + offsetMinutes * 60_000);
  return (
    `${local.getUTCFullYear()}-${pad(local.getUTCMonth() + 1)}-${pad(local.getUTCDate())}` +
    `T${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}:${pad(local.getUTCSeconds())}` +
    formatOffset(offsetMinutes)
  );
}

/** Shifts a timestamp by N minutes while keeping its original offset. */
export function shiftIsoMinutes(iso: string, minutes: number): string {
  const wc = parseWallClock(iso);
  return toIsoWithOffset(wc.instant + minutes * 60_000, wc.offsetMinutes);
}

export function shiftIsoDays(iso: string, days: number): string {
  return shiftIsoMinutes(iso, days * 24 * 60);
}

/** Shifts an "HH:mm" wall-clock value, wrapping around midnight. */
export function shiftClock(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/** Calendar date key (YYYY-MM-DD) of an instant in the given offset. */
export function dateKeyAt(instant: number, offsetMinutes: number): string {
  return toIsoWithOffset(instant, offsetMinutes).slice(0, 10);
}

/** Whole-day difference between two date keys (b - a). */
export function daysBetween(a: string, b: string): number {
  const toUtc = (k: string) => {
    const [y, m, d] = k.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}

/** Local JS Date for a date key, for display formatting only. */
export function dateFromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}
