import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useStoreState } from '@/store/createStore';
import { colors, maxContentWidth, radius, shadows, spacing } from '@/theme';

import { dismissToast, toastStore, type Toast, type ToastTone } from './toastStore';

const TONE_ICON: Record<ToastTone, { icon: IconName; color: string }> = {
  info: { icon: 'notifications-outline', color: colors.primary },
  success: { icon: 'checkmark-circle-outline', color: colors.primary },
  error: { icon: 'alert-circle-outline', color: colors.danger },
};

/** Avisos in-app (substituem push notifications no MVP). */
export function ToastHost() {
  const toasts = useStoreState(toastStore);
  const insets = useSafeAreaInsets();
  if (toasts.length === 0) return null;
  return (
    <View style={[styles.host, { top: insets.top + spacing.sm }]} pointerEvents="box-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </View>
  );
}

function ToastItem({ toast }: { toast: Toast }) {
  const router = useRouter();
  const [anim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.spring(anim, { toValue: 1, useNativeDriver: Platform.OS !== 'web', friction: 8 }).start();
  }, [anim]);

  const tone = TONE_ICON[toast.tone];
  const onPress = () => {
    dismissToast(toast.id);
    if (toast.href) router.push(toast.href);
  };

  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
      }}>
      <Pressable
        accessibilityRole={toast.href ? 'button' : 'alert'}
        onPress={onPress}
        style={[styles.toast, shadows.floating]}>
        {toast.avatarUri ? (
          <Avatar uri={toast.avatarUri} name={toast.title} size={36} ring />
        ) : (
          <Icon name={tone.icon} size={24} color={tone.color} />
        )}
        <View style={styles.texts}>
          <AppText variant="bodyStrong" color="primary" numberOfLines={1}>
            {toast.title}
          </AppText>
          {toast.message && (
            <AppText variant="caption" color="textMuted" numberOfLines={2}>
              {toast.message}
            </AppText>
          )}
        </View>
        {toast.href && <Icon name="chevron-forward" size={18} color="primary" />}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    gap: spacing.sm,
    alignItems: 'center',
    zIndex: 1000,
  },
  toast: {
    width: '100%',
    maxWidth: maxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  texts: { flex: 1, gap: 2 },
});
