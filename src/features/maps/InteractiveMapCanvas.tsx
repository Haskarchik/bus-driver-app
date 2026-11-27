import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import type { LatLng } from '@/domain/types';
import type { ThemeMode } from '@/store/settingsStore';
import { palettes, useTheme } from '@/theme';
import { buildMapCss, BUS_MARKER_HTML, MAP_TILES, routeStrokeColors } from './mapTheme';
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

const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

function buildNativeMapHtml(mode: ThemeMode): string {
  const c = palettes[mode];
  const t = MAP_TILES[mode];
  const strokes = routeStrokeColors(mode);

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<style>
  html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: ${c.mapBase}; }
  ${buildMapCss(mode)}
</style>
<script src="${LEAFLET_JS}"></script>
</head>
<body>
<div id="map"></div>
<script>
  var map, group, pending = null;
  function init() {
    if (typeof L === 'undefined') return;
    map = L.map('map', { zoomControl: false, attributionControl: false });
    L.tileLayer(${JSON.stringify(t.base)}, { maxZoom: 18, maxNativeZoom: 16 }).addTo(map);
    L.tileLayer(${JSON.stringify(t.labels)}, { maxZoom: 18, maxNativeZoom: 16, opacity: ${mode === 'dark' ? 0.72 : 0.85} }).addTo(map);
    group = L.layerGroup().addTo(map);
    if (pending) { renderState(pending); pending = null; }
  }
  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  function renderState(d) {
    if (!map || !group) { pending = d; return; }
    group.clearLayers();
    var pts = d.polyline.map(function(p){ return [p.lat, p.lng]; });

    if (d.busPosition && d.stops.length > 0) {
      var st = d.stops[0].coords;
      var dist = Math.hypot(d.busPosition.lat - st.lat, d.busPosition.lng - st.lng);
      if (dist > 0.0005 && dist < 0.02) {
        L.polyline([[d.busPosition.lat, d.busPosition.lng], [st.lat, st.lng]], {
          color: '${strokes.approach}', weight: 3.5, opacity: 0.85, dashArray: '6 8'
        }).addTo(group);
      }
    }

    if (pts.length >= 2) {
      L.polyline(pts, { color: '${strokes.halo}', weight: 14, opacity: 0.22, lineCap: 'round', lineJoin: 'round' }).addTo(group);
      L.polyline(pts, { color: '${strokes.core}', weight: 5, opacity: 0.96, lineCap: 'round', lineJoin: 'round', className: 'route-glow-49x' }).addTo(group);
    }

    d.stops.forEach(function(s, idx) {
      var end = s.kind !== 'middle';
      var lbl = s.kind === 'start' ? 'A' : (s.kind === 'end' ? 'B' : String(idx + 1));
      var sz = end ? 24 : 22;
      var pin = '<div class="pin-49x ' + (end ? 'pin-49x--end' : 'pin-49x--mid') + '">' + lbl + '</div>';
      var m = L.marker([s.coords.lat, s.coords.lng], {
        icon: L.divIcon({ className: '', html: pin, iconSize: [sz, sz], iconAnchor: [sz/2, sz/2] }),
        zIndexOffset: end ? 300 : 200
      }).addTo(group);
      var shortName = s.stop.length > 16 ? s.stop.slice(0, 15) + '…' : s.stop;
      var tip = '<span class="tip-49x-time ' + (end ? 'tip-49x-time--lime' : 'tip-49x-time--cyan') + '">' + esc(s.time) + '</span><span class="tip-49x-name">' + esc(shortName) + '</span>';
      var dir = s.kind === 'start' ? 'left' : (s.kind === 'end' ? 'right' : 'top');
      var offset = dir === 'left' ? [-12, 0] : (dir === 'right' ? [12, 0] : [0, -12]);
      m.bindTooltip(tip, {
        permanent: Boolean(d.showTooltips) && end,
        direction: dir,
        offset: offset,
        className: 'tip-49x'
      });
    });

    if (d.busPosition) {
      L.marker([d.busPosition.lat, d.busPosition.lng], {
        icon: L.divIcon({ className: '', html: ${JSON.stringify(BUS_MARKER_HTML)}, iconSize: [34, 34], iconAnchor: [17, 17] }),
        zIndexOffset: 500
      }).addTo(group);
    }

    var fitPts = pts.slice();
    if (d.busPosition) fitPts.push([d.busPosition.lat, d.busPosition.lng]);
    if (fitPts.length >= 2) {
      map.fitBounds(L.latLngBounds(fitPts), {
        paddingTopLeft: [44, d.topPadding || 38],
        paddingBottomRight: [44, d.bottomPadding || 68],
        maxZoom: 15,
        animate: Boolean(d.animate)
      });
    } else if (fitPts.length === 1) {
      map.setView(fitPts[0], 14);
    }
  }
  window.__update49xMap = renderState;
  window.addEventListener('load', init);
</script>
</body>
</html>`;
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
  const webRef = useRef<WebView>(null);
  const html = useMemo(() => buildNativeMapHtml(mode), [mode]);

  const payload = useMemo(
    () =>
      JSON.stringify({
        stops,
        polyline,
        busPosition,
        showTooltips,
        topPadding,
        bottomPadding,
        animate: recenterTrigger > 0,
      }),
    [bottomPadding, busPosition, polyline, recenterTrigger, showTooltips, stops, topPadding],
  );

  const pushUpdate = () => {
    webRef.current?.injectJavaScript(`window.__update49xMap && window.__update49xMap(${payload}); true;`);
  };

  useEffect(() => {
    pushUpdate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload]);

  return (
    <View style={[styles.root, { backgroundColor: colors.mapBase }]}>
      <WebView
        key={mode}
        ref={webRef}
        source={{ html }}
        onLoadEnd={pushUpdate}
        style={[styles.web, { backgroundColor: colors.mapBase }]}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        nestedScrollEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  web: { flex: 1 },
});
