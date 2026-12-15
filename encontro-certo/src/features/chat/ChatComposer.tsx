import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui';
import { MAX_MESSAGE_LENGTH } from '@/domain/rules';
import { colors, radius, spacing, typography } from '@/theme';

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
        style={[styles.send, !canSend && styles.sendDisabled]}>
        <Icon name="send" size={18} color="textOnPrimary" />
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
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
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
    backgroundColor: colors.background,
    outlineWidth: 0,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.4 },
});
