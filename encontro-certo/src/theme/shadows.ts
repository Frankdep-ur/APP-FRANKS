import { Platform, type ViewStyle } from 'react-native';

export const shadows = {
  card: Platform.select<ViewStyle>({
    web: { boxShadow: '0 4px 16px rgba(30, 23, 25, 0.08)' },
    default: {
      shadowColor: '#1E1719',
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
  }),
  floating: Platform.select<ViewStyle>({
    web: { boxShadow: '0 8px 28px rgba(30, 23, 25, 0.18)' },
    default: {
      shadowColor: '#1E1719',
      shadowOpacity: 0.18,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 8 },
      elevation: 8,
    },
  }),
} as const;
