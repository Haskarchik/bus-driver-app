import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';
import { useWindowDimensions } from 'react-native';
import { sizes } from './tokens';

export interface Responsive {
  width: number;
  height: number;
  /** Width of the app column (full width on phones, capped on tablets/desktop). */
  contentWidth: number;
  isCompact: boolean;
  isWide: boolean;
  /** Font scale clamped around the 390pt reference design. */
  fontScale: number;
  /** Horizontal screen padding. */
  gutter: number;
}

const REFERENCE_WIDTH = 390;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function computeResponsive(width: number, height: number): Responsive {
  const contentWidth = Math.min(width, sizes.maxContentWidth);
  return {
    width,
    height,
    contentWidth,
    isCompact: contentWidth < 360,
    isWide: width >= 600,
    fontScale: clamp(contentWidth / REFERENCE_WIDTH, 0.88, 1.08),
    gutter: contentWidth < 360 ? 12 : 16,
  };
}

const ResponsiveContext = createContext<Responsive>(computeResponsive(REFERENCE_WIDTH, 844));

export function ResponsiveProvider({ children }: PropsWithChildren) {
  const { width, height } = useWindowDimensions();
  const value = useMemo(() => computeResponsive(width, height), [width, height]);
  return <ResponsiveContext.Provider value={value}>{children}</ResponsiveContext.Provider>;
}

export const useResponsive = () => useContext(ResponsiveContext);
