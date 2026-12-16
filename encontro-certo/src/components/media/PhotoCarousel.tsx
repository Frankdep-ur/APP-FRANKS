import { Image, type ImageSource } from 'expo-image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import { colors, gradients, radius, spacing } from '@/theme';

/** URL (string), imagem embutida (`require`) ou fonte do expo-image. */
export type CarouselPhoto = string | number | ImageSource;

const toSource = (photo: CarouselPhoto) => (typeof photo === 'string' ? { uri: photo } : photo);
const photoKey = (photo: CarouselPhoto, i: number) =>
  typeof photo === 'string' ? `${photo}-${i}` : `photo-${i}`;

interface PhotoCarouselProps {
  photos: CarouselPhoto[];
  /** Altura fixa; se omitida usa proporção 3:4 da largura. */
  height?: number;
  rounded?: boolean;
  /** Conteúdo sobreposto na parte de baixo (nome, idade...). */
  overlay?: ReactNode;
  /** Conteúdo extra por foto (ex.: selo "Foto enviada"). */
  renderPhotoBadge?: (index: number) => ReactNode;
  accessibilityLabel?: string;
  /** Modo controlado: foto exibida (ex.: ao tocar numa miniatura da galeria). */
  index?: number;
  onIndexChange?: (index: number) => void;
}

/**
 * Carrossel de fotos estilo Tinder: deslize ou toque nas laterais para trocar,
 * com indicadores em segmentos no topo.
 */
export function PhotoCarousel({
  photos,
  height,
  rounded = true,
  overlay,
  renderPhotoBadge,
  accessibilityLabel = 'Fotos do perfil',
  index: controlledIndex,
  onIndexChange,
}: PhotoCarouselProps) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  const [internalIndex, setInternalIndex] = useState(0);
  const index = controlledIndex ?? internalIndex;
  const resolvedHeight = height ?? (width ? Math.round((width * 4) / 3) : 0);

  const setIndex = (next: number) => {
    if (controlledIndex === undefined) setInternalIndex(next);
    if (next !== index) onIndexChange?.(next);
  };

  // No modo controlado, acompanha a foto escolhida por fora.
  useEffect(() => {
    if (width && controlledIndex !== undefined) {
      scrollRef.current?.scrollTo({ x: controlledIndex * width, animated: true });
    }
  }, [controlledIndex, width]);

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(photos.length - 1, next));
    setIndex(clamped);
    scrollRef.current?.scrollTo({ x: clamped * width, animated: true });
  };

  const onLayout = (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width));

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!width) return;
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <View
      onLayout={onLayout}
      style={[styles.container, rounded && styles.rounded, { height: resolvedHeight || 320 }]}
      accessibilityLabel={`${accessibilityLabel}, foto ${index + 1} de ${photos.length}`}>
      {width > 0 && (
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onMomentumEnd}
          onScrollEndDrag={onMomentumEnd}
          scrollEventThrottle={32}>
          {photos.map((photo, i) => (
            <View key={photoKey(photo, i)} style={{ width, height: resolvedHeight }}>
              <Image source={toSource(photo)} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
              {photos.length > 1 && (
                <View style={styles.tapZones}>
                  <Pressable style={styles.flex} onPress={() => goTo(i - 1)} accessibilityLabel="Foto anterior" />
                  <Pressable style={styles.flex} onPress={() => goTo(i + 1)} accessibilityLabel="Próxima foto" />
                </View>
              )}
              {renderPhotoBadge && <View style={styles.photoBadge}>{renderPhotoBadge(i)}</View>}
            </View>
          ))}
        </ScrollView>
      )}

      {photos.length > 1 && (
        <View style={styles.indicators} pointerEvents="none">
          {photos.map((photo, i) => (
            <View key={`${photoKey(photo, i)}-dot`} style={[styles.segment, i === index && styles.segmentActive]} />
          ))}
        </View>
      )}

      {overlay && (
        <View style={styles.overlay} pointerEvents="box-none">
          {overlay}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  rounded: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  flex: { flex: 1 },
  tapZones: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  photoBadge: { position: 'absolute', top: spacing.xl, left: spacing.md },
  indicators: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    gap: 4,
  },
  segment: { flex: 1, height: 2, borderRadius: 1, backgroundColor: 'rgba(245, 240, 230, 0.28)' },
  segmentActive: { backgroundColor: colors.primary },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.lg,
    backgroundImage: gradients.photoBottom,
  },
});
