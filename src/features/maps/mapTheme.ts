import type { ThemeMode } from '@/store/settingsStore';
import { palettes } from '@/theme';

export const MAP_TILES: Record<ThemeMode, { base: string; labels: string }> = {
  dark: {
    base: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    labels: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
  },
  light: {
    base: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    labels: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
  },
};

export function routeStrokeColors(mode: ThemeMode) {
  return mode === 'dark'
    ? { halo: '#B5F232', core: '#B5F232', approach: '#3BB8F5' }
    : { halo: '#65A30D', core: '#65A30D', approach: '#0284C7' };
}

/** Core Leaflet positioning + adaptive dark/light 49x styling (Web + Native WebView). */
export function buildMapCss(mode: ThemeMode): string {
  const c = palettes[mode];
  const isDark = mode === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.05)';
  const tileFilter = isDark
    ? 'brightness(0.66) contrast(1.24)'
    : 'brightness(1.0) contrast(1.06) saturate(0.95)';
  const tipBg = isDark ? 'rgba(16, 19, 25, 0.92)' : 'rgba(255, 255, 255, 0.95)';
  const tipBorder = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.14)';
  const tipShadow = isDark ? '0 4px 12px rgba(0,0,0,0.48)' : '0 4px 12px rgba(15,23,42,0.14)';
  const routeGlow = isDark
    ? 'drop-shadow(0 0 8px rgba(181, 242, 50, 0.55))'
    : 'drop-shadow(0 2px 5px rgba(101, 163, 13, 0.35))';

  return `
.leaflet-container {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100%;
  background-color: ${c.mapBase};
  background-image:
    linear-gradient(to right, ${gridColor} 1px, transparent 1px),
    linear-gradient(to bottom, ${gridColor} 1px, transparent 1px);
  background-size: 36px 36px;
  font-family: 'Roboto Condensed', -apple-system, BlinkMacSystemFont, sans-serif;
  outline: 0;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.leaflet-pane, .leaflet-tile, .leaflet-marker-icon, .leaflet-marker-shadow,
.leaflet-tile-container, .leaflet-pane > svg, .leaflet-pane > canvas,
.leaflet-zoom-box, .leaflet-image-layer, .leaflet-layer {
  position: absolute;
  left: 0;
  top: 0;
}
.leaflet-tile { visibility: hidden; filter: inherit; }
.leaflet-tile-loaded { visibility: inherit; }
.leaflet-tile-pane { z-index: 200; filter: ${tileFilter}; }
.leaflet-overlay-pane { z-index: 400; }
.leaflet-shadow-pane { z-index: 500; }
.leaflet-marker-pane { z-index: 600; }
.leaflet-tooltip-pane { z-index: 650; }
.leaflet-popup-pane { z-index: 700; }
.leaflet-control-container { display: none !important; }

.leaflet-zoom-animated { transform-origin: 0 0; }
.leaflet-zoom-anim .leaflet-zoom-animated { transition: transform 0.22s cubic-bezier(0,0,0.25,1); }
.leaflet-fade-anim .leaflet-tile { transition: opacity 0.2s linear; }

.route-glow-49x { filter: ${routeGlow}; }

.pin-49x {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 0.3px;
  box-sizing: border-box;
}
.pin-49x--end {
  width: 24px;
  height: 24px;
  background: ${c.lime};
  color: ${c.textOnAccent};
  border: 2px solid ${c.surface};
  box-shadow: 0 0 0 6px ${c.limeSoft}, 0 2px 10px rgba(0, 0, 0, 0.25);
}
.pin-49x--mid {
  width: 22px;
  height: 22px;
  background: ${c.surface};
  color: ${c.cyan};
  border: 2px solid ${c.cyan};
  box-shadow: 0 0 0 5px ${c.cyanSoft};
}

.tip-49x.leaflet-tooltip {
  background: ${tipBg};
  border: 1px solid ${tipBorder};
  border-radius: 8px;
  color: ${c.textPrimary};
  padding: 3px 7px;
  box-shadow: ${tipShadow};
  white-space: nowrap;
  pointer-events: none;
}
.tip-49x.leaflet-tooltip::before { display: none; }
.tip-49x-time { font-size: 11px; font-weight: 700; font-variant-numeric: tabular-nums; margin-right: 4px; }
.tip-49x-time--lime { color: ${c.limeText}; }
.tip-49x-time--cyan { color: ${c.cyan}; }
.tip-49x-name { font-size: 11px; color: ${c.textPrimary}; }

.bus-49x {
  width: 34px;
  height: 34px;
  border-radius: 17px;
  background: ${c.cyanSoft};
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 16px ${c.cyan};
}
.bus-49x-body {
  width: 18px;
  height: 24px;
  border-radius: 5px;
  background: ${c.surface};
  border: 2px solid ${c.cyan};
  display: flex;
  justify-content: center;
  padding-top: 3px;
  box-sizing: border-box;
}
.bus-49x-glass { width: 10px; height: 6px; border-radius: 2px; background: ${c.cyan}; }
`;
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function stopPinHtml(label: string, isEndpoint: boolean): string {
  return `<div class="pin-49x ${isEndpoint ? 'pin-49x--end' : 'pin-49x--mid'}">${escapeHtml(label)}</div>`;
}

export function stopTooltipHtml(time: string, stopName: string, isEndpoint: boolean): string {
  const short = stopName.length > 16 ? `${stopName.slice(0, 15)}…` : stopName;
  return `<span class="tip-49x-time ${isEndpoint ? 'tip-49x-time--lime' : 'tip-49x-time--cyan'}">${escapeHtml(time)}</span><span class="tip-49x-name">${escapeHtml(short)}</span>`;
}

export const BUS_MARKER_HTML =
  '<div class="bus-49x"><div class="bus-49x-body"><div class="bus-49x-glass"></div></div></div>';
