import { format } from 'date-fns';
import type { TFunction } from 'i18next';
import type { BadgeTone } from '@/components/ui';
import { relativeDay } from '@/domain/schedule';
import { dateFromKey, parseWallClock } from '@/domain/time';
import type { AssignmentStatus } from '@/domain/types';
import { dateLocale } from '@/i18n';

export const STATUS_TONE: Record<AssignmentStatus, BadgeTone> = {
  not_started: 'amber',
  en_route: 'lime',
  arrived_at_pickup: 'cyan',
  in_progress: 'lime',
  completed: 'green',
  cancelled: 'red',
};

/** Formats a calendar key like "Wed, Dec 2" (or "Ср, 2 груд.") in the active language. */
export function formatShortDate(dateKey: string, language: string): string {
  const date = dateFromKey(dateKey);
  const pattern = language === 'uk' ? 'EEE, d MMM' : 'EEE, MMM d';
  const raw = format(date, pattern, { locale: dateLocale(language) });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

/** Splits a day heading into bold primary label ("Today") and secondary date ("Wed, Dec 2"). */
export function formatDayHeading(
  dateKey: string,
  todayKey: string,
  language: string,
  t: TFunction,
): { primary: string; secondary?: string } {
  const rel = relativeDay(dateKey, todayKey);
  const shortDate = formatShortDate(dateKey, language);
  if (!rel) return { primary: shortDate };
  return { primary: t(`common.${rel}`), secondary: shortDate };
}

/** Human-friendly elapsed label for dispatcher updates ("12m ago", "2h ago"). */
export function formatRelativeAgo(iso: string, now: number, t: TFunction): string {
  const diffMin = Math.max(0, Math.floor((now - parseWallClock(iso).instant) / 60_000));
  if (diffMin < 1) return t('detail.change.justNow');
  if (diffMin < 60) return t('detail.change.minutesAgo', { n: diffMin });
  return t('detail.change.hoursAgo', { n: Math.floor(diffMin / 60) });
}

export function driverInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
