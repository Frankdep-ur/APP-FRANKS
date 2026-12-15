import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { colors, fonts, radius, spacing } from '@/theme';

interface PhotoGridProps {
  photos: string[];
  onChange: (photos: string[]) => void | Promise<void>;
  min: number;
  max: number;
  disabled?: boolean;
}

/**
 * Grade editável de fotos de perfil (estilo Tinder): slots numerados, a
 * primeira é a principal, mínimo obrigatório destacado.
 */
export function PhotoGrid({ photos, onChange, min, max, disabled = false }: PhotoGridProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [picking, setPicking] = useState(false);

  const pickImages = async () => {
    const remaining = max - photos.length;
    if (remaining <= 0 || disabled) return;
    setPicking(true);
    try {
      // Abrir a galeria não exige permissão prévia (seletor do sistema).
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: remaining > 1,
        selectionLimit: remaining,
        // Recorte só é suportado na seleção única.
        allowsEditing: remaining === 1,
        aspect: [3, 4],
        quality: 0.8,
      });
      if (result.canceled) return;
      const uris = result.assets.map((a) => a.uri).filter((uri) => !photos.includes(uri));
      if (uris.length > 0) await onChange([...photos, ...uris].slice(0, max));
    } finally {
      setPicking(false);
    }
  };

  const removeAt = async (index: number) => {
    setSelected(null);
    await onChange(photos.filter((_, i) => i !== index));
  };

  const makeMain = async (index: number) => {
    setSelected(null);
    const next = [...photos];
    const [photo] = next.splice(index, 1);
    await onChange([photo, ...next]);
  };

  const slots = Array.from({ length: max }, (_, i) => i);

  return (
    <View style={styles.wrapper}>
      <View style={styles.grid}>
        {slots.map((i) => {
          const uri = photos[i];
          const required = i < min;
          if (uri) {
            return (
              <Pressable
                key={`photo-${i}`}
                accessibilityRole="button"
                accessibilityLabel={`Foto ${i + 1}${i === 0 ? ', principal' : ''}. Toque para opções`}
                disabled={disabled}
                onPress={() => setSelected(i)}
                style={styles.slot}>
                <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
                <View style={styles.indexBadge}>
                  <AppText variant="caption" color="primary" style={styles.bold}>
                    {i === 0 ? 'Principal' : i + 1}
                  </AppText>
                </View>
                <View style={styles.editBadge}>
                  <Icon name="ellipsis-horizontal" size={14} color="primary" />
                </View>
              </Pressable>
            );
          }
          const isNext = i === photos.length;
          return (
            <Pressable
              key={`empty-${i}`}
              testID={isNext ? 'photo-slot-add' : undefined}
              accessibilityRole="button"
              accessibilityLabel={`Adicionar foto ${i + 1}${required ? ' (obrigatória)' : ' (opcional)'}`}
              disabled={disabled || picking || !isNext}
              onPress={pickImages}
              style={[styles.slot, styles.empty, required && styles.emptyRequired, !isNext && styles.emptyIdle]}>
              {picking && isNext ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <>
                  <View style={[styles.plus, required && styles.plusRequired]}>
                    <Icon name="add" size={22} color="primary" />
                  </View>
                  <AppText variant="label" color={required ? 'primary' : 'textSubtle'} style={styles.slotLabel}>
                    {required ? 'Obrigatória' : 'Opcional'}
                  </AppText>
                </>
              )}
            </Pressable>
          );
        })}
      </View>

      <Dialog
        visible={selected !== null}
        title={`Foto ${selected !== null ? selected + 1 : ''}`}
        icon="image"
        onDismiss={() => setSelected(null)}
        actions={[
          ...(selected !== null && selected > 0
            ? [{ label: 'Tornar principal', icon: 'star' as const, onPress: () => makeMain(selected) }]
            : []),
          { label: 'Remover foto', icon: 'trash' as const, variant: 'danger' as const, onPress: () => selected !== null && removeAt(selected) },
          { label: 'Cancelar', variant: 'ghost' as const, onPress: () => setSelected(null) },
        ]}
      />
    </View>
  );
}

const GAP = spacing.sm;

const styles = StyleSheet.create({
  wrapper: { width: '100%' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  slot: {
    width: '31.5%',
    aspectRatio: 3 / 4,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    gap: spacing.sm,
  },
  emptyRequired: { borderColor: colors.borderStrong },
  emptyIdle: { opacity: 0.55 },
  plus: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusRequired: { borderColor: colors.primary, borderWidth: 1.5 },
  slotLabel: { fontSize: 9, letterSpacing: 1.6 },
  indexBadge: {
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
  editBadge: {
    position: 'absolute',
    right: 6,
    top: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(5, 7, 10, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bold: { fontFamily: fonts.sansSemiBold },
});
