import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { showToast } from '@/components/feedback';
import { AppText, Button, EmptyState, Icon, PageHeading, Screen } from '@/components/ui';
import { config } from '@/config';
import { MIN_PHOTOS } from '@/domain/rules';
import { CodeInput, signupDraftStore, useExitAuthFlow } from '@/features/auth';
import { authService } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { useStoreState } from '@/store/createStore';
import { colors, fonts, radius, spacing } from '@/theme';
import { maskPhone } from '@/utils/phone';

const CODE_LENGTH = 6;

/** Passo 2: confirmação do telefone pelo código recebido por SMS. */
export default function VerifyScreen() {
  const router = useRouter();
  const exitFlow = useExitAuthFlow();
  const draft = useStoreState(signupDraftStore);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!draft) {
    return (
      <Screen edges={[]}>
        <EmptyState
          icon="chatbox-ellipses-outline"
          title="Sessão de verificação expirada"
          description="Informe seu telefone novamente para receber um novo código."
          actionLabel="Voltar"
          onAction={() => router.replace('/auth/signup')}
        />
      </Screen>
    );
  }

  const resendIn = Math.max(0, Math.ceil((draft.resendAvailableAt - now) / 1000));

  const confirm = async (value: string = code) => {
    if (value.length !== CODE_LENGTH || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const user =
        draft.mode === 'signup' && draft.gender
          ? await authService.signUp({
              name: draft.name,
              age: draft.age,
              gender: draft.gender,
              phone: draft.phone,
              code: value,
            })
          : await authService.signIn(draft.phone, value);
      signupDraftStore.setState(null);
      showToast({
        title: draft.mode === 'signup' ? 'Telefone verificado!' : `Bem-vindo(a) de volta, ${user.name}!`,
        tone: 'success',
      });
      if (user.photos.length < MIN_PHOTOS) {
        router.replace({ pathname: '/auth/photos', params: { flow: 'signup' } });
      } else {
        exitFlow(2);
      }
    } catch (e) {
      setError(errorMessage(e));
      setCode('');
    } finally {
      setSubmitting(false);
    }
  };

  const onChangeCode = (value: string) => {
    setCode(value);
    setError(null);
    if (value.length === CODE_LENGTH) confirm(value);
  };

  const resend = async () => {
    try {
      const res = await authService.requestSmsCode(draft.phone);
      signupDraftStore.setState({
        ...draft,
        debugCode: res.debugCode,
        resendAvailableAt: Date.now() + res.resendInSec * 1000,
      });
      setCode('');
      setError(null);
      showToast({ title: 'Novo código enviado', tone: 'success' });
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <Screen
      scroll
      keyboardAware
      edges={[]}
      footer={
        <Button
          testID="verify-submit"
          title="Confirmar código"
          onPress={() => confirm()}
          loading={submitting}
          disabled={code.length !== CODE_LENGTH}
          fullWidth
          size="lg"
        />
      }>
      <PageHeading
        eyebrow={draft.mode === 'signup' ? 'Passo 2 de 3 · Verificação' : 'Verificação'}
        title="Digite o código"
        description={
          <AppText color="textMuted">
            Enviamos um SMS com 6 dígitos para{' '}
            <AppText variant="bodyStrong" color="primaryLight">
              {maskPhone(draft.phone)}
            </AppText>
            .
          </AppText>
        }
        divider
      />

      {config.demoTools && draft.debugCode && (
        <View style={styles.demo} testID="sms-demo-box">
          <View style={styles.demoIcon}>
            <Icon name="chatbox-ellipses-outline" size={18} color="primary" />
          </View>
          <View style={styles.flex}>
            <AppText variant="label" color="textSubtle">
              SMS simulado · demonstração
            </AppText>
            <AppText>
              Seu código é{' '}
              <AppText color="primary" style={styles.demoCode}>
                {draft.debugCode}
              </AppText>
            </AppText>
          </View>
          <Button title="Preencher" size="sm" variant="secondary" onPress={() => onChangeCode(draft.debugCode!)} />
        </View>
      )}

      <CodeInput value={code} onChange={onChangeCode} error={Boolean(error)} />

      {error && (
        <AppText color="danger" align="center">
          {error}
        </AppText>
      )}

      <View style={styles.resendRow}>
        {resendIn > 0 ? (
          <AppText color="textMuted">Reenviar código em {resendIn}s</AppText>
        ) : (
          <Pressable accessibilityRole="button" onPress={resend} hitSlop={8}>
            <AppText color="primary" style={styles.bold}>
              Reenviar código
            </AppText>
          </Pressable>
        )}
        <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8}>
          <AppText color="textMuted">Trocar número</AppText>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontFamily: fonts.sansSemiBold },
  demo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  demoIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  demoCode: { fontFamily: fonts.serifSemiBold, fontSize: 17, letterSpacing: 2 },
  resendRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.xs },
});
