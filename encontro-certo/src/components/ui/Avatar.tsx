import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { colors, fonts } from '@/theme';
import { initials } from '@/utils/text';

import { AppText } from './AppText';

interface AvatarProps {
  uri?: string;
  name: string;
  size?: number;
  ring?: boolean;
}

export function Avatar({ uri, name, size = 44, ring = false }: AvatarProps) {
  const dimension = { width: size, height: size, borderRadius: size / 2 };
  const photo = (
    <View style={[styles.container, dimension]}>
      {uri ? (
        <Image source={{ uri }} style={dimension} contentFit="cover" transition={150} accessibilityLabel={name} />
      ) : (
        <AppText color="primary" style={{ fontFamily: fonts.serifSemiBold, fontSize: size * 0.36 }}>
          {initials(name)}
        </AppText>
      )}
    </View>
  );
  if (!ring) return photo;
  const gap = size >= 64 ? 4 : 3;
  const outer = size + gap * 2 + 3;
  return <View style={[styles.ring, { width: outer, height: outer, borderRadius: outer / 2 }]}>{photo}</View>;
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ring: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
