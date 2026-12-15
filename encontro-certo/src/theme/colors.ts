/**
 * Paleta do Encontro Certo. Tons quentes (vinho/rosé) remetem a jantar e encontro.
 */
export const colors = {
  primary: '#C8264E',
  primaryDark: '#9E1B3C',
  primarySoft: '#FCE8EE',
  accent: '#F0A23B',
  accentSoft: '#FFF3E0',

  background: '#FBF7F5',
  surface: '#FFFFFF',
  surfaceMuted: '#F4EEEB',
  border: '#EADFDB',

  text: '#1E1719',
  textMuted: '#6F6367',
  textSubtle: '#A2969A',
  textOnPrimary: '#FFFFFF',

  success: '#23925E',
  successSoft: '#E3F5EC',
  warning: '#C77A0A',
  warningSoft: '#FFF4E0',
  danger: '#C93A3A',
  dangerSoft: '#FDEAEA',
  info: '#2F6FB5',
  infoSoft: '#E6F0FA',

  overlay: 'rgba(20, 12, 15, 0.55)',
  scrim: 'rgba(0, 0, 0, 0.45)',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorName = keyof typeof colors;
