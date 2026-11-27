import { Fragment, type ReactNode } from 'react';
import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { fonts, useResponsive, useTheme, variantStyle, type ColorToken, type TextVariant } from '@/theme';

export interface AppTextProps extends RNTextProps {
  variant?: TextVariant;
  color?: ColorToken;
  bold?: boolean;
  align?: TextStyle['textAlign'];
  tabular?: boolean;
  strike?: boolean;
}

export function AppText({
  variant = 'body',
  color = 'textPrimary',
  bold,
  align,
  tabular,
  strike,
  style,
  ...rest
}: AppTextProps) {
  const { fontScale } = useResponsive();
  const { colors } = useTheme();
  return (
    <RNText
      maxFontSizeMultiplier={1.4}
      {...rest}
      style={[
        variantStyle(variant, fontScale),
        { color: colors[color] },
        bold && { fontFamily: fonts.bold },
        align && { textAlign: align },
        tabular && { fontVariant: ['tabular-nums'] },
        strike && { textDecorationLine: 'line-through' },
        style,
      ]}
    />
  );
}

export function EmphasisText({ children, ...props }: Omit<AppTextProps, 'children'> & { children: string }) {
  const parts = children.split('**');
  const nodes: ReactNode[] = parts.map((part, i) =>
    i % 2 === 1 ? (
      <AppText key={i} {...props} bold>
        {part}
      </AppText>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
  return <AppText {...props}>{nodes}</AppText>;
}
