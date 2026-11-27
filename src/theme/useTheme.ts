import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useSettingsStore, type ThemeMode } from '@/store/settingsStore';
import { getShadows, palettes, type ThemeColors, type ThemeShadows } from './tokens';

export interface ActiveTheme {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  shadows: ThemeShadows;
}

export function useTheme(): ActiveTheme {
  const mode = useSettingsStore((s) => s.theme);
  return useMemo(
    () => ({
      mode,
      isDark: mode === 'dark',
      colors: palettes[mode],
      shadows: getShadows(mode),
    }),
    [mode],
  );
}

/** Memoizes themed StyleSheets per theme mode without recreating on every render. */
export function useThemedStyles<T extends StyleSheet.NamedStyles<T>>(
  factory: (colors: ThemeColors, shadows: ThemeShadows, isDark: boolean) => T,
): T {
  const { colors, shadows, isDark } = useTheme();
  return useMemo(() => StyleSheet.create(factory(colors, shadows, isDark)), [colors, factory, isDark, shadows]);
}
