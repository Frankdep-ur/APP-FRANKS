import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui';
import { MAX_MESSAGE_LENGTH } from '@/domain/rules';
import { colors, gradients, radius, spacing, typography } from '@/theme';

interface ChatComposerProps {
  onSend: (text: string) => Promise<void> | void;
}

export function ChatComposer({ onSend }: ChatComposerProps) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const insets = useSafeAreaInsets();
  const canSend = text.trim().length > 0 && !sending;

  const send = async () => {
    if (!canSend) return;
    const value = text;
    setText('');
    setSending(true);
    try {
      await onSend(value);
    } catch {
      setText(value);
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <TextInput
        testID="chat-input"
        value={text}
        onChangeText={setText}
        placeholder="Escreva uma mensagem..."
        placeholderTextColor={colors.textSubtle}
        selectionColor={colors.primary}
        cursorColor={colors.primary}
        style={styles.input}
        multiline
        maxLength={MAX_MESSAGE_LENGTH}
        onSubmitEditing={send}
        submitBehavior="submit"
        returnKeyType="send"
      />
      <Pressable
        testID="chat-send"
        accessibilityRole="button"
        accessibilityLabel="Enviar mensagem"
        disabled={!canSend}
        onPress={send}
        style={[styles.send, canSend ? styles.sendActive : styles.sendDisabled]}>
        <Icon name="paper-plane" size={18} color={canSend ? 'textOnPrimary' : 'textSubtle'} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    maxHeight: 120,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingTop: 11,
    paddingBottom: 11,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    outlineWidth: 0,
    outlineColor: 'transparent',
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendActive: { backgroundColor: colors.primary, backgroundImage: gradients.gold },
  sendDisabled: { backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border },
});
