import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';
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
  return (
    <View style={[styles.container, dimension, ring && styles.ring]}>
      {uri ? (
        <Image source={{ uri }} style={dimension} contentFit="cover" transition={150} accessibilityLabel={name} />
      ) : (
        <AppText variant="bodyStrong" color="primaryDark" style={{ fontSize: size * 0.36 }}>
          {initials(name)}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ring: { borderWidth: 2, borderColor: colors.primary },
});
