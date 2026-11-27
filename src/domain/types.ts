/**
 * Core domain model for the driver app.
 *
 * The base shape follows the JSON provided in the brief (driver + assignments).
 * Fields marked "extension" are additions documented in README.md.
 */

export type AssignmentType = 'shuttle' | 'tour';

/** The ordered, driver-controlled lifecycle of an assignment. */
export const STATUS_FLOW = [
  'not_started',
  'en_route',
  'arrived_at_pickup',
  'in_progress',
  'completed',
] as const;

export type FlowStatus = (typeof STATUS_FLOW)[number];

/** `cancelled` is an extension: only the dispatcher can set it. */
export type AssignmentStatus = FlowStatus | 'cancelled';

export interface Driver {
  id: string;
  name: string;
  /** extension: used by mock login + profile */
  phone: string;
  /** extension: used by mock login + profile */
  email: string;
  /** extension */
  depot: string;
}

export interface Bus {
  plate: string;
  seats: number;
  /** extension */
  model?: string;
}

export interface TimePlace {
  /** ISO-8601 with explicit UTC offset of the operator, e.g. 2026-12-02T05:20:00+01:00 */
  time: string;
  place: string;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface RouteStop {
  /** Wall-clock "HH:mm" in the operator's timezone */
  time: string;
  stop: string;
  /** extension: geographic coordinates for the interactive route map */
  coords?: LatLng;
}

/** extension: when each status was reached. */
export interface StatusLogEntry {
  status: FlowStatus;
  at: string;
}

export type ChangeField =
  | 'startTime'
  | 'startPlace'
  | 'endTime'
  | 'endPlace'
  | 'bus'
  | 'passengers'
  | 'route'
  | 'status';

export interface FieldDiff {
  field: ChangeField;
  before: string;
  after: string;
}

export type ChangeKind = 'updated' | 'added' | 'cancelled';

/** extension: a dispatcher change the driver must acknowledge. */
export interface DispatcherChange {
  id: string;
  kind: ChangeKind;
  reason: string;
  receivedAt: string;
  diffs: FieldDiff[];
  /** Snapshot of the last acknowledged version, so stacked changes diff correctly. */
  baseline: AssignmentSnapshot | null;
  acknowledgedAt: string | null;
}

export type IssueCategory = 'traffic_delay' | 'mechanical' | 'passenger' | 'detour';

/** extension: issues reported by the driver. */
export interface IssueReport {
  id: string;
  category: IssueCategory;
  delayMinutes: number | null;
  note: string;
  reportedAt: string;
}

export interface Assignment {
  id: string;
  type: AssignmentType;
  client: string;
  bus: Bus;
  start: TimePlace;
  end: TimePlace;
  passengers: number;
  route: RouteStop[];
  status: AssignmentStatus;
  updatedAt: string;

  /** extension */
  notes?: string;
  /** extension */
  statusLog: StatusLogEntry[];
  /** extension: unacknowledged dispatcher change (blocks status updates) */
  pendingChange: DispatcherChange | null;
  /** extension: acknowledged changes, newest first */
  changeHistory: DispatcherChange[];
  /** extension */
  issues: IssueReport[];
}

/** The subset of fields a dispatcher can change and the driver must see diffs for. */
export type AssignmentSnapshot = Pick<
  Assignment,
  'start' | 'end' | 'bus' | 'passengers' | 'route' | 'status'
>;

export interface Schedule {
  driver: Driver;
  assignments: Assignment[];
}
