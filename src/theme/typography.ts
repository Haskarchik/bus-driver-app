import type { TextStyle } from 'react-native';

export const fonts = {
  light: 'RobotoCondensed_300Light',
  regular: 'RobotoCondensed_400Regular',
  bold: 'RobotoCondensed_700Bold',
} as const;

export type FontWeightToken = keyof typeof fonts;

interface VariantSpec {
  size: number;
  lineHeight: number;
  weight: FontWeightToken;
  letterSpacing?: number;
  uppercase?: boolean;
}

/** Type scale tuned for glanceability (condensed face, generous sizes). */
export const textVariants = {
  display: { size: 44, lineHeight: 50, weight: 'bold', letterSpacing: -0.5 },
  h1: { size: 28, lineHeight: 34, weight: 'bold' },
  h2: { size: 24, lineHeight: 29, weight: 'bold' },
  time: { size: 32, lineHeight: 38, weight: 'regular' },
  title: { size: 19, lineHeight: 24, weight: 'bold' },
  body: { size: 16, lineHeight: 22, weight: 'regular' },
  bodyStrong: { size: 16, lineHeight: 22, weight: 'bold' },
  label: { size: 14, lineHeight: 19, weight: 'regular' },
  caption: { size: 13, lineHeight: 17, weight: 'regular' },
  micro: { size: 11, lineHeight: 14, weight: 'bold', letterSpacing: 0.6, uppercase: true },
  button: { size: 18, lineHeight: 22, weight: 'bold', letterSpacing: 0.3 },
} satisfies Record<string, VariantSpec>;

export type TextVariant = keyof typeof textVariants;

export function variantStyle(variant: TextVariant, scale: number): TextStyle {
  const v: VariantSpec = textVariants[variant];
  return {
    fontFamily: fonts[v.weight],
    fontSize: Math.round(v.size * scale),
    lineHeight: Math.round(v.lineHeight * scale),
    letterSpacing: v.letterSpacing,
    textTransform: v.uppercase ? 'uppercase' : undefined,
  };
}
