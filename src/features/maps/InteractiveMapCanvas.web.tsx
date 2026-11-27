import L from 'leaflet';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import type { LatLng } from '@/domain/types';
import { useTheme } from '@/theme';
import {
  buildMapCss,
  BUS_MARKER_HTML,
  MAP_TILES,
  routeStrokeColors,
  stopPinHtml,
  stopTooltipHtml,
} from './mapTheme';
import type { ResolvedStop } from './routeGeometry';

export interface InteractiveMapCanvasProps {
  stops: readonly ResolvedStop[];
  polyline: readonly LatLng[];
  busPosition: LatLng | null;
  showTooltips?: boolean;
  recenterTrigger?: number;
  topPadding?: number;
  bottomPadding?: number;
}

const STYLE_ELEMENT_ID = '49x-leaflet-theme';

function syncMapStyles(css: string) {
  if (typeof document === 'undefined') return;
  let el = document.getElementById(STYLE_ELEMENT_ID);
  if (!el) {
    el = document.createElement('style');
    el.id = STYLE_ELEMENT_ID;
    document.head.appendChild(el);
  }
  el.textContent = css;
}

export function InteractiveMapCanvas({
  stops,
  polyline,
  busPosition,
  showTooltips = false,
  recenterTrigger = 0,
  topPadding = 38,
  bottomPadding = 68,
}: InteractiveMapCanvasProps) {
  const { mode, colors } = useTheme();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tilesRef = useRef<L.LayerGroup | null>(null);
  const overlayRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      zoomControl: false,
      attributionControl: false,
      preferCanvas: false,
      scrollWheelZoom: true,
    });

    tilesRef.current = L.layerGroup().addTo(map);
    overlayRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => map.invalidateSize({ animate: false }))
        : null;
    ro?.observe(container);

    return () => {
      ro?.disconnect();
      map.remove();
      mapRef.current = null;
      tilesRef.current = null;
      overlayRef.current = null;
    };
  }, []);

  // Switch tile layers & CSS whenever dark/light theme changes
  useEffect(() => {
    syncMapStyles(buildMapCss(mode));
    const tileGroup = tilesRef.current;
    if (!tileGroup) return;
    tileGroup.clearLayers();
    const t = MAP_TILES[mode];
    L.tileLayer(t.base, { maxZoom: 18, maxNativeZoom: 16 }).addTo(tileGroup);
    L.tileLayer(t.labels, { maxZoom: 18, maxNativeZoom: 16, opacity: mode === 'dark' ? 0.72 : 0.85 }).addTo(tileGroup);
  }, [mode]);

  useEffect(() => {
    const map = mapRef.current;
    const group = overlayRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const strokes = routeStrokeColors(mode);
    const latLngs: [number, number][] = polyline.map((p) => [p.lat, p.lng]);

    if (busPosition && stops.length > 0) {
      const start = stops[0].coords;
      const dist = Math.hypot(busPosition.lat - start.lat, busPosition.lng - start.lng);
      if (dist > 0.0005 && dist < 0.02) {
        L.polyline(
          [
            [busPosition.lat, busPosition.lng],
            [start.lat, start.lng],
          ],
          { color: strokes.approach, weight: 3.5, opacity: 0.85, dashArray: '6 8' },
        ).addTo(group);
      }
    }

    if (latLngs.length >= 2) {
      L.polyline(latLngs, {
        color: strokes.halo,
        weight: 14,
        opacity: mode === 'dark' ? 0.22 : 0.24,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(group);

      L.polyline(latLngs, {
        color: strokes.core,
        weight: 5,
        opacity: 0.96,
        lineCap: 'round',
        lineJoin: 'round',
        className: 'route-glow-49x',
        interactive: false,
      }).addTo(group);
    }

    stops.forEach((s, idx) => {
      const isEndpoint = s.kind !== 'middle';
      const label = s.kind === 'start' ? 'A' : s.kind === 'end' ? 'B' : String(idx + 1);
      const size = isEndpoint ? 24 : 22;

      const marker = L.marker([s.coords.lat, s.coords.lng], {
        icon: L.divIcon({
          className: '',
          html: stopPinHtml(label, isEndpoint),
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        }),
        zIndexOffset: isEndpoint ? 300 : 200,
      }).addTo(group);

      const dir = s.kind === 'start' ? 'left' : s.kind === 'end' ? 'right' : 'top';
      const offset: [number, number] = dir === 'left' ? [-12, 0] : dir === 'right' ? [12, 0] : [0, -12];

      marker.bindTooltip(stopTooltipHtml(s.time, s.stop, isEndpoint), {
        permanent: showTooltips && isEndpoint,
        direction: dir,
        offset,
        className: 'tip-49x',
      });
    });

    if (busPosition) {
      L.marker([busPosition.lat, busPosition.lng], {
        icon: L.divIcon({
          className: '',
          html: BUS_MARKER_HTML,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        }),
        zIndexOffset: 500,
      }).addTo(group);
    }

    const fitPts: [number, number][] = [...latLngs];
    if (busPosition) fitPts.push([busPosition.lat, busPosition.lng]);

    if (fitPts.length >= 2) {
      const bounds = L.latLngBounds(fitPts);
      map.fitBounds(bounds, {
        paddingTopLeft: [44, topPadding],
        paddingBottomRight: [44, bottomPadding],
        maxZoom: 15,
        animate: recenterTrigger > 0,
      });
    } else if (fitPts.length === 1) {
      map.setView(fitPts[0], 14);
    }
  }, [bottomPadding, busPosition, mode, polyline, recenterTrigger, showTooltips, stops, topPadding]);

  return (
    <View style={[styles.root, { backgroundColor: colors.mapBase }]}>
      <div ref={hostRef} style={{ ...webDivStyle, backgroundColor: colors.mapBase }} />
    </View>
  );
}

const webDivStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  position: 'relative',
};

const styles = StyleSheet.create({
  root: { flex: 1 },
});
