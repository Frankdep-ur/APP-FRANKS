import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '@/theme';

import { AppText } from './AppText';
import { Button, type ButtonProps } from './Button';
import { Icon, type IconName } from './Icon';

export interface DialogAction {
  label: string;
  onPress: () => void;
  variant?: ButtonProps['variant'];
  icon?: IconName;
}

interface DialogProps {
  visible: boolean;
  title: string;
  message?: string;
  icon?: IconName;
  actions: DialogAction[];
  onDismiss: () => void;
  children?: React.ReactNode;
}

/**
 * Diálogo/ação em folha, multiplataforma (o Alert nativo não funciona na web).
 */
export function Dialog({ visible, title, message, icon, actions, onDismiss, children }: DialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onDismiss} accessibilityLabel="Fechar">
        <Pressable style={[styles.sheet, shadows.floating]} onPress={() => undefined} accessibilityRole="alert">
          {icon && (
            <View style={styles.iconWrap}>
              <Icon name={icon} size={26} color="primary" />
            </View>
          )}
          <AppText variant="title" color="primary" align="center">
            {title}
          </AppText>
          {message && (
            <AppText variant="body" color="textMuted" align="center">
              {message}
            </AppText>
          )}
          {children}
          <View style={styles.actions}>
            {actions.map((action) => (
              <Button
                key={action.label}
                title={action.label}
                icon={action.icon}
                variant={action.variant ?? 'primary'}
                onPress={action.onPress}
                fullWidth
              />
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: spacing.xl,
    gap: spacing.md,
  },
  iconWrap: {
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
});
