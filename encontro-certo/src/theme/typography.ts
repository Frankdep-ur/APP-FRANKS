import type { TextStyle } from 'react-native';

import { fonts } from './fonts';

export const typography = {
  /** Nomes e títulos de destaque (Playfair). */
  display: { fontFamily: fonts.serifSemiBold, fontSize: 32, lineHeight: 39 },
  title: { fontFamily: fonts.serifSemiBold, fontSize: 25, lineHeight: 31 },
  subtitle: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 25 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.sansSemiBold, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
  /** Rótulos em caixa alta espaçada (ex.: GALERIA, SOBRE VOCÊ). */
  label: { fontFamily: fonts.sansSemiBold, fontSize: 11, lineHeight: 15, letterSpacing: 1.8, textTransform: 'uppercase' },
  /** Texto de botão: caixa alta com respiro. */
  button: { fontFamily: fonts.sansSemiBold, fontSize: 14, lineHeight: 18, letterSpacing: 1.4, textTransform: 'uppercase' },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
