import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';

import { textVariants, useToneColor, type TextTone, type TextVariant } from './theme';

export type TextProps = NativeTextProps & {
  variant?: TextVariant;
  tone?: TextTone;
};

export function Text({ variant = 'body', tone = 'primary', style, ...rest }: TextProps) {
  const color = useToneColor(tone);
  return <NativeText {...rest} style={[textVariants[variant], { color }, style]} />;
}
