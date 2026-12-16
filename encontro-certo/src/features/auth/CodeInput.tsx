import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';

import { AppText } from '@/components/ui';
import { colors, fonts, radius, shadows, spacing } from '@/theme';

interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: boolean;
  autoFocus?: boolean;
}

/** Campo de código SMS com caixas individuais (aceita autopreenchimento do SO). */
export function CodeInput({ value, onChange, length = 6, error = false, autoFocus = true }: CodeInputProps) {
  const inputRef = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);
  const digits = value.split('');

  return (
    <Pressable onPress={() => inputRef.current?.focus()} style={styles.container} accessibilityLabel="Código de verificação">
      {Array.from({ length }, (_, i) => {
        const active = focused && (i === value.length || (i === length - 1 && value.length === length));
        return (
          <View key={i} style={[styles.box, active && styles.boxActive, error && styles.boxError]}>
            <AppText color="primary" style={styles.digit}>
              {digits[i] ?? ''}
            </AppText>
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        testID="sms-code-input"
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.hiddenInput}
        caretHidden
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  box: {
    width: 46,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontFamily: fonts.serifSemiBold, fontSize: 26, lineHeight: 32 },
  boxActive: { borderColor: colors.primaryLight, ...shadows.glow },
  boxError: { borderColor: colors.danger },
  hiddenInput: { ...StyleSheet.absoluteFill, opacity: 0.01, color: 'transparent' },
});
