import { loadSeedSchedule } from '@/data/loadSeed';
import { advance } from '@/domain/statusMachine';
import { computeBusPosition, fallbackPolyline, resolveRouteStops } from '../routeGeometry';

const seed = loadSeedSchedule();
const trip = seed.assignments.find((a) => a.id === 'asg-1042')!;

describe('routeGeometry', () => {
  it('resolves real coordinates and marks start, middle, and end stops', () => {
    const resolved = resolveRouteStops(trip.route);
    expect(resolved).toHaveLength(3);
    expect(resolved.map((s) => s.kind)).toEqual(['start', 'middle', 'end']);
    expect(resolved[0].coords).toEqual({ lat: 48.1424, lng: 11.5501 });
  });

  it('builds a multi-segment fallback polyline between stops', () => {
    const resolved = resolveRouteStops(trip.route);
    const poly = fallbackPolyline(resolved);
    expect(poly.length).toBeGreaterThan(resolved.length);
    expect(poly[0]).toEqual(resolved[0].coords);
    expect(poly[poly.length - 1]).toEqual(resolved[resolved.length - 1].coords);
  });

  it('places the live bus marker according to the current driver status', () => {
    const poly = fallbackPolyline(resolveRouteStops(trip.route));
    expect(computeBusPosition(trip, poly)).toBeNull();

    const enRoute = advance(trip, seed.assignments, '2026-12-02T05:00:00+01:00');
    const enRoutePos = computeBusPosition(enRoute, poly)!;
    expect(enRoutePos.lat).toBeLessThan(poly[0].lat);

    const arrived = advance(enRoute, [enRoute], '2026-12-02T05:15:00+01:00');
    expect(computeBusPosition(arrived, poly)).toEqual(poly[0]);

    const inProgress = advance(arrived, [arrived], '2026-12-02T05:22:00+01:00');
    const midPos = computeBusPosition(inProgress, poly)!;
    expect(midPos).not.toEqual(poly[0]);
    expect(midPos).not.toEqual(poly[poly.length - 1]);
  });
});
