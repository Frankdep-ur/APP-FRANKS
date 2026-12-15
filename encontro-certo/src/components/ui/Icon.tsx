import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { colors, type ColorName } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

interface IconProps {
  name: IconName;
  size?: number;
  color?: ColorName | (string & {});
}

export function Icon({ name, size = 20, color = 'text' }: IconProps) {
  const resolved = color in colors ? colors[color as ColorName] : color;
  return <Ionicons name={name} size={size} color={resolved} />;
}

/** Converte um nome vindo de dados (string) em ícone válido, com fallback. */
export function toIconName(name: string, fallback: IconName = 'restaurant'): IconName {
  return name in Ionicons.glyphMap ? (name as IconName) : fallback;
}
