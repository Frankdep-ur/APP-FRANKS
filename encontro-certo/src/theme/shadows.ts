import { Platform, type ViewStyle } from 'react-native';

export const shadows = {
  card: Platform.select<ViewStyle>({
    web: { boxShadow: '0 10px 28px rgba(0, 0, 0, 0.45)' },
    default: {
      shadowColor: '#000000',
      shadowOpacity: 0.45,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 10 },
      elevation: 6,
    },
  }),
  floating: Platform.select<ViewStyle>({
    web: { boxShadow: '0 16px 40px rgba(0, 0, 0, 0.6)' },
    default: {
      shadowColor: '#000000',
      shadowOpacity: 0.6,
      shadowRadius: 28,
      shadowOffset: { width: 0, height: 16 },
      elevation: 12,
    },
  }),
  /** Brilho dourado (token: 0 8px 24px rgba(212,175,55,0.15)). */
  glow: Platform.select<ViewStyle>({
    web: { boxShadow: '0 8px 24px rgba(212, 175, 55, 0.18)' },
    default: {
      shadowColor: '#D4AF37',
      shadowOpacity: 0.22,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
      elevation: 6,
    },
  }),
} as const;
