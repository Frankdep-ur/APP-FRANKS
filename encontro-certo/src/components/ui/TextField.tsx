import { useState, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

interface TextFieldProps extends TextInputProps {
  ref?: Ref<TextInputInstance>;
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: IconName;
}

export function TextField({
  ref,
  label,
  error,
  hint,
  leftIcon,
  style,
  onFocus,
  onBlur,
  multiline,
  ...rest
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrapper}>
      {label && (
        <AppText variant="label" color="primary" style={styles.label}>
          {label}
        </AppText>
      )}
      <View
        style={[
          styles.field,
          multiline && styles.multiline,
          focused && styles.focused,
          error ? styles.errored : null,
        ]}>
        {leftIcon && <Icon name={leftIcon} size={18} color={focused ? 'primary' : 'textSubtle'} />}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          style={[styles.input, multiline && styles.inputMultiline, style]}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
      </View>
      {error ? (
        <AppText variant="caption" color="danger">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" color="textMuted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  label: { marginBottom: spacing.xxs },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  multiline: { alignItems: 'flex-start', paddingVertical: spacing.sm },
  focused: { borderColor: colors.primaryLight, ...shadows.glow },
  errored: { borderColor: colors.danger },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.sm,
    // Remove o contorno de foco padrão do navegador (a borda do campo já indica o foco).
    outlineWidth: 0,
    outlineColor: 'transparent',
  },
  inputMultiline: { minHeight: 72, textAlignVertical: 'top' },
});
