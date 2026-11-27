import type { Assignment, LatLng, RouteStop } from '@/domain/types';

export interface ResolvedStop {
  index: number;
  time: string;
  stop: string;
  coords: LatLng;
  kind: 'start' | 'middle' | 'end';
}

const KNOWN_COORDS: Record<string, LatLng> = {
  'central bus station': { lat: 48.1424, lng: 11.5501 },
  'market square': { lat: 48.1372, lng: 11.5755 },
  'northfield plant': { lat: 48.1886, lng: 11.5642 },
  'eastgate housing': { lat: 48.1544, lng: 11.6168 },
  'grand hotel europa': { lat: 48.1419, lng: 11.5625 },
  'old town cathedral': { lat: 48.1386, lng: 11.5736 },
  'lakeside viewpoint': { lat: 48.1731, lng: 11.5522 },
  'university square': { lat: 48.1508, lng: 11.5806 },
  'techpark campus': { lat: 48.2094, lng: 11.6085 },
  'city airport terminal 1': { lat: 48.3537, lng: 11.775 },
  'valley rest stop': { lat: 48.248, lng: 11.652 },
  'alpine resort lodge': { lat: 48.115, lng: 11.592 },
  'riverside hospital': { lat: 48.1375, lng: 11.6012 },
  'old town bridge': { lat: 48.1322, lng: 11.5882 },
};

/** Resolves coordinates for every stop, falling back cleanly if a custom stop lacks explicit coords. */
export function resolveRouteStops(route: readonly RouteStop[]): ResolvedStop[] {
  return route.map((item, idx) => {
    const known = KNOWN_COORDS[item.stop.trim().toLowerCase()];
    const coords: LatLng = item.coords ??
      known ?? {
        lat: 48.14 + idx * 0.015,
        lng: 11.55 + (idx % 2 === 0 ? 0.01 : 0.025),
      };
    const kind = idx === 0 ? 'start' : idx === route.length - 1 ? 'end' : 'middle';
    return { index: idx, time: item.time, stop: item.stop, coords, kind };
  });
}

/** Builds a smooth fallback polyline with gentle street-like bends between stops when offline. */
export function fallbackPolyline(stops: readonly ResolvedStop[]): LatLng[] {
  if (stops.length <= 1) return stops.map((s) => s.coords);
  const pts: LatLng[] = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i].coords;
    const b = stops[i + 1].coords;
    pts.push(a);
    pts.push({ lat: a.lat + (b.lat - a.lat) * 0.48, lng: a.lng + (b.lng - a.lng) * 0.35 });
    pts.push({ lat: a.lat + (b.lat - a.lat) * 0.52, lng: a.lng + (b.lng - a.lng) * 0.72 });
  }
  pts.push(stops[stops.length - 1].coords);
  return pts;
}

/** Picks a realistic live bus coordinate along the route based on the current driver status. */
export function computeBusPosition(assignment: Assignment, path: readonly LatLng[]): LatLng | null {
  if (path.length === 0) return null;
  if (assignment.status === 'en_route') {
    // Slightly approaching pickup point from the south-west
    const pickup = path[0];
    return { lat: pickup.lat - 0.0045, lng: pickup.lng - 0.0038 };
  }
  if (assignment.status === 'arrived_at_pickup') {
    return path[0];
  }
  if (assignment.status === 'in_progress') {
    const idx = Math.min(path.length - 1, Math.max(1, Math.floor(path.length * 0.42)));
    return path[idx];
  }
  return null;
}

const routeCache = new Map<string, LatLng[]>();

/**
 * Fetches real street-following driving geometry via public OSRM when online,
 * caching results per stop chain and silently falling back to `fallbackPolyline` offline.
 */
export async function fetchRoadPolyline(stops: readonly ResolvedStop[]): Promise<LatLng[]> {
  const fallback = fallbackPolyline(stops);
  if (stops.length < 2) return fallback;

  const coordStr = stops.map((s) => `${s.coords.lng.toFixed(5)},${s.coords.lat.toFixed(5)}`).join(';');
  const cached = routeCache.get(coordStr);
  if (cached) return cached;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 3500) : null;

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson`;
    const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
    if (!res.ok) return fallback;
    const json = (await res.json()) as {
      routes?: { geometry?: { coordinates?: [number, number][] } }[];
    };
    const raw = json.routes?.[0]?.geometry?.coordinates;
    if (!raw || raw.length < 2) return fallback;
    const road: LatLng[] = raw.map(([lng, lat]) => ({ lat, lng }));
    routeCache.set(coordStr, road);
    return road;
  } catch {
    return fallback;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
