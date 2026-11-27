import { useEffect, useState } from 'react';
import type { Assignment, LatLng } from '@/domain/types';
import {
  computeBusPosition,
  fallbackPolyline,
  fetchRoadPolyline,
  resolveRouteStops,
  type ResolvedStop,
} from './routeGeometry';

export interface RouteMapData {
  stops: ResolvedStop[];
  polyline: LatLng[];
  busPosition: LatLng | null;
}

/**
 * Resolves real stop coordinates immediately, upgrades the polyline to
 * street-snapped OSRM geometry when online, and computes live bus placement.
 */
export function useRouteMapData(assignment: Assignment, includeBus: boolean): RouteMapData {
  const stopsKey = assignment.route
    .map((r) => `${r.stop}:${r.coords?.lat ?? ''},${r.coords?.lng ?? ''}`)
    .join('|');

  const [stops, setStops] = useState<ResolvedStop[]>(() => resolveRouteStops(assignment.route));
  const [polyline, setPolyline] = useState<LatLng[]>(() => fallbackPolyline(resolveRouteStops(assignment.route)));

  useEffect(() => {
    const resolved = resolveRouteStops(assignment.route);
    setStops(resolved);
    setPolyline(fallbackPolyline(resolved));

    let cancelled = false;
    fetchRoadPolyline(resolved).then((road) => {
      if (!cancelled) setPolyline(road);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopsKey]);

  const busPosition = includeBus ? computeBusPosition(assignment, polyline) : null;
  return { stops, polyline, busPosition };
}
