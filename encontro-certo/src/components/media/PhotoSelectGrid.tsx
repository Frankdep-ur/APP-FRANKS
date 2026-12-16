import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { colors, fonts, radius, spacing } from '@/theme';

interface PhotoSelectGridProps {
  photos: string[];
  selected: string | null;
  onSelect: (uri: string) => void;
}

/** Grade para escolher UMA foto (ex.: qual foto enviar junto com o interesse). */
export function PhotoSelectGrid({ photos, selected, onSelect }: PhotoSelectGridProps) {
  return (
    <View style={styles.grid}>
      {photos.map((uri, i) => {
        const isSelected = uri === selected;
        return (
          <Pressable
            key={uri}
            testID={`select-photo-${i}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={`Foto ${i + 1}${i === 0 ? ', principal' : ''}`}
            onPress={() => onSelect(uri)}
            style={[styles.item, isSelected && styles.itemSelected]}>
            <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
            {i === 0 && (
              <View style={styles.mainTag}>
                <AppText variant="caption" color="primary" style={styles.bold}>
                  Principal
                </AppText>
              </View>
            )}
            <View style={[styles.check, isSelected && styles.checkSelected]}>
              {isSelected && <Icon name="checkmark" size={16} color="textOnPrimary" />}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  item: {
    width: '31.5%',
    aspectRatio: 3 / 4,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  itemSelected: { borderColor: colors.primary },
  mainTag: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(5, 7, 10, 0.7)',
  },
  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: colors.text,
    backgroundColor: 'rgba(5, 7, 10, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  bold: { fontFamily: fonts.sansSemiBold },
});
