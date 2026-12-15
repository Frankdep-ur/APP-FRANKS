/**
 * Paleta premium do Encontro Certo: fundos escuros (navy/preto) com acentos
 * dourados. Fonte: "Paleta de Cores Premium — Estilo Exclusivo".
 */
export const palette = {
  navy: '#0A0E17', // Navy Profundo — fundo principal
  black: '#05070A', // Preto Absoluto — cards e modais
  gold: '#D4AF37', // Ouro Clássico — ações primárias, títulos, ícones
  goldLight: '#E8C872', // Ouro Claro — destaques, hover
  goldDark: '#B8962E', // Ouro Escuro — pressed, bordas
  goldPale: '#F5E6B0', // fim do gradiente dourado
  ivory: '#F5F0E6', // Marfim — texto principal
  cream: '#E8E0C8', // Creme Suave — texto secundário
  gray: '#8A8070', // Cinza Premium — terciário, placeholders
} as const;

export const colors = {
  primary: palette.gold,
  primaryDark: palette.goldDark,
  primaryLight: palette.goldLight,
  primarySoft: 'rgba(212, 175, 55, 0.12)',
  accent: palette.goldLight,
  accentSoft: 'rgba(232, 200, 114, 0.10)',

  background: palette.navy,
  surface: palette.black,
  surfaceMuted: '#111726',
  border: 'rgba(184, 150, 46, 0.32)',
  borderStrong: 'rgba(212, 175, 55, 0.7)',
  hairline: 'rgba(245, 240, 230, 0.08)',

  text: palette.ivory,
  textMuted: 'rgba(232, 224, 200, 0.74)',
  textSubtle: palette.gray,
  textOnPrimary: palette.navy,

  success: '#8FD1A8',
  successSoft: 'rgba(143, 209, 168, 0.12)',
  warning: palette.goldLight,
  warningSoft: 'rgba(232, 200, 114, 0.12)',
  danger: '#E89090',
  dangerSoft: 'rgba(232, 144, 144, 0.12)',
  info: '#AFC3E0',
  infoSoft: 'rgba(175, 195, 224, 0.12)',

  overlay: 'rgba(5, 7, 10, 0.72)',
  scrim: 'rgba(5, 7, 10, 0.78)',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorName = keyof typeof colors;

/** Gradientes (CSS `linear-gradient`, suportado pelo RN via `backgroundImage`). */
export const gradients = {
  /** Botão primário: ouro com brilho metálico no centro. */
  gold: 'linear-gradient(105deg, #B8962E 0%, #D4AF37 28%, #F0D98C 52%, #D4AF37 76%, #B8962E 100%)',
  /** Linha fina dourada que some nas pontas. */
  goldLine: 'linear-gradient(90deg, rgba(212,175,55,0) 0%, rgba(212,175,55,0.9) 50%, rgba(212,175,55,0) 100%)',
  /** Escurece a base de uma foto para o texto ficar legível. */
  photoBottom: 'linear-gradient(to bottom, rgba(5,7,10,0) 0%, rgba(5,7,10,0.35) 45%, rgba(5,7,10,0.92) 100%)',
  /** Fundo de capa de restaurante. */
  cover: 'linear-gradient(135deg, #151B2B 0%, #0A0E17 55%, #05070A 100%)',
} as const;
