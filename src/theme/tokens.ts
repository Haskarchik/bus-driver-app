import type { ViewStyle } from 'react-native';
import type { ThemeMode } from '@/store/settingsStore';

/**
 * Dual-palette design tokens for the 49x Driver Portal:
 * - `dark`: Night-shift cockpit palette (05:20 AM / overnight shifts, prevents cabin glare)
 * - `light`: High-contrast daylight cab palette (midday sun readability)
 */
export const darkColors = {
  canvas: '#2A2F38',
  screen: '#0D0F13',
  surface: '#1A1D23',
  surfaceRaised: '#252931',
  surfacePressed: '#2E333C',
  surfaceGlass: 'rgba(26, 29, 35, 0.88)',
  surfaceFloating: 'rgba(20, 23, 29, 0.94)',
  surfaceSheet: '#16191E',
  surfaceFooter: 'rgba(13, 15, 19, 0.96)',
  surfaceWarning: '#1F1A12',
  surfaceMuted: 'rgba(26, 29, 35, 0.6)',
  surfaceSlide: '#161C12',
  surfaceDanger: '#191414',
  overlay: 'rgba(8, 9, 12, 0.62)',
  borderSubtle: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.16)',

  lime: '#B5F232',
  limeText: '#B5F232',
  limeSoft: 'rgba(181, 242, 50, 0.14)',
  amber: '#FF9F0A',
  amberSoft: 'rgba(255, 159, 10, 0.14)',
  amberPlate: '#FFA51F',
  cyan: '#3BB8F5',
  cyanSoft: 'rgba(59, 184, 245, 0.16)',
  red: '#FF453A',
  redSoft: 'rgba(255, 69, 58, 0.16)',
  green: '#7DDB4A',
  greenSoft: 'rgba(125, 219, 74, 0.14)',

  textPrimary: '#F3F5F8',
  textSecondary: '#A3A9B3',
  textTertiary: '#6C727D',
  textOnAccent: '#0D0F13',
  disabled: '#3A3F48',
  disabledText: '#7C828C',

  mapBase: '#15181D',
  mapStreet: '#262A31',
  mapStreetMajor: '#313742',
  mapBlock: '#1C2026',
} as const;

export type ThemeColors = { [K in keyof typeof darkColors]: string };
export type ColorToken = keyof ThemeColors;

export const lightColors: ThemeColors = {
  canvas: '#D9DFE8',
  screen: '#F2F4F8',
  surface: '#FFFFFF',
  surfaceRaised: '#E9EDF4',
  surfacePressed: '#DCE2EC',
  surfaceGlass: 'rgba(255, 255, 255, 0.92)',
  surfaceFloating: 'rgba(255, 255, 255, 0.95)',
  surfaceSheet: '#FFFFFF',
  surfaceFooter: 'rgba(242, 244, 248, 0.96)',
  surfaceWarning: '#FFF7E6',
  surfaceMuted: 'rgba(255, 255, 255, 0.72)',
  surfaceSlide: '#EAF6D3',
  surfaceDanger: '#FFF1F0',
  overlay: 'rgba(15, 23, 42, 0.42)',
  borderSubtle: 'rgba(15, 23, 42, 0.09)',
  borderStrong: 'rgba(15, 23, 42, 0.18)',

  lime: '#9CE016',
  limeText: '#4D7C0F',
  limeSoft: 'rgba(132, 204, 22, 0.18)',
  amber: '#D97706',
  amberSoft: 'rgba(217, 119, 6, 0.14)',
  amberPlate: '#F59E0B',
  cyan: '#0284C7',
  cyanSoft: 'rgba(2, 132, 199, 0.12)',
  red: '#DC2626',
  redSoft: 'rgba(220, 38, 38, 0.12)',
  green: '#16A34A',
  greenSoft: 'rgba(22, 163, 74, 0.12)',

  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textTertiary: '#64748B',
  textOnAccent: '#0D0F13',
  disabled: '#CBD5E1',
  disabledText: '#64748B',

  mapBase: '#E8EDF3',
  mapStreet: '#CBD5E1',
  mapStreetMajor: '#94A3B8',
  mapBlock: '#DDE4EC',
};

export const palettes: Record<ThemeMode, ThemeColors> = {
  dark: darkColors,
  light: lightColors,
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  chip: 6,
  input: 12,
  button: 14,
  card: 16,
  sheet: 24,
  pill: 999,
} as const;

export const sizes = {
  touchMin: 48,
  ctaHeight: 60,
  headerHeight: 56,
  maxContentWidth: 480,
} as const;

export interface ThemeShadows {
  limeGlow: ViewStyle;
  amberGlow: ViewStyle;
  card: ViewStyle;
}

export function getShadows(mode: ThemeMode): ThemeShadows {
  const dark = mode === 'dark';
  return {
    limeGlow: {
      shadowColor: dark ? darkColors.lime : '#65A30D',
      shadowOpacity: dark ? 0.45 : 0.28,
      shadowRadius: dark ? 16 : 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 6,
    },
    amberGlow: {
      shadowColor: dark ? darkColors.amber : '#D97706',
      shadowOpacity: dark ? 0.3 : 0.18,
      shadowRadius: dark ? 14 : 10,
      shadowOffset: { width: 0, height: 2 },
      elevation: 4,
    },
    card: {
      shadowColor: '#0F172A',
      shadowOpacity: dark ? 0.35 : 0.08,
      shadowRadius: dark ? 12 : 10,
      shadowOffset: { width: 0, height: dark ? 6 : 3 },
      elevation: dark ? 3 : 2,
    },
  };
}

export const motion = {
  fast: 140,
  base: 220,
  slow: 320,
  toastMs: 5000,
} as const;
