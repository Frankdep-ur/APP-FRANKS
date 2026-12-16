import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Icon, PageHeading, Screen, TextField } from '@/components/ui';
import { validateAge, validateName } from '@/domain/rules';
import type { Gender } from '@/domain/types';
import { signupDraftStore } from '@/features/auth';
import { authService } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { colors, fonts, radius, shadows, spacing } from '@/theme';
import { formatPhoneBR, isValidPhoneBR, onlyDigits } from '@/utils/phone';

type Mode = 'signup' | 'login';

/** Passo 1 do cadastro: nome, idade, gênero e telefone (ou só telefone, para entrar). */
export default function SignupScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: Mode }>();
  const [mode, setMode] = useState<Mode>(params.mode === 'login' ? 'login' : 'signup');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [submitting, setSubmitting] = useState(false);

  const isSignup = mode === 'signup';

  const validate = () => {
    const next: Record<string, string | undefined> = {};
    if (isSignup) {
      const n = validateName(name);
      if (!n.ok) next.name = n.error;
      const a = validateAge(Number(age));
      if (!age || !a.ok) next.age = a.error ?? 'Informe sua idade.';
      if (!gender) next.gender = 'Selecione uma opção.';
    }
    if (!isValidPhoneBR(phone)) next.phone = 'Informe um celular válido com DDD.';
    setErrors(next);
    return Object.values(next).every((v) => !v);
  };

  const submit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await authService.requestSmsCode(phone);
      if (!isSignup && !res.isRegistered) {
        setErrors({ phone: 'Não encontramos uma conta com esse número. Crie sua conta.' });
        return;
      }
      signupDraftStore.setState({
        // Telefone já cadastrado no modo cadastro: o SMS apenas faz o login.
        mode: isSignup && !res.isRegistered ? 'signup' : 'login',
        name: name.trim(),
        age: Number(age),
        gender,
        phone: onlyDigits(phone),
        debugCode: res.debugCode,
        resendAvailableAt: Date.now() + res.resendInSec * 1000,
      });
      router.push('/auth/verify');
    } catch (error) {
      setErrors({ phone: errorMessage(error) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen
      scroll
      keyboardAware
      edges={[]}
      footer={
        <Button
          testID="signup-submit"
          title="Enviar código por SMS"
          icon="chatbox-ellipses-outline"
          onPress={submit}
          loading={submitting}
          fullWidth
          size="lg"
        />
      }>
      <PageHeading
        eyebrow={isSignup ? 'Passo 1 de 3 · Sobre você' : 'Bem-vindo(a) de volta'}
        title={isSignup ? 'Crie sua conta' : 'Entre com seu telefone'}
        description={
          isSignup
            ? 'Usamos o seu celular para confirmar que você é uma pessoa real. Nada é publicado sem sua permissão.'
            : 'Enviaremos um código por SMS para confirmar que é você.'
        }
        divider
      />

      {isSignup && (
        <>
          <TextField
            testID="signup-name"
            label="Nome"
            placeholder="Como você quer ser chamado(a)"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoComplete="given-name"
            maxLength={40}
            error={errors.name}
          />
          <TextField
            testID="signup-age"
            label="Idade"
            placeholder="Ex.: 29"
            value={age}
            onChangeText={(t) => setAge(t.replace(/\D/g, '').slice(0, 2))}
            keyboardType="number-pad"
            maxLength={2}
            error={errors.age}
            hint="É preciso ter 18 anos ou mais."
          />
          <View style={styles.genderBlock}>
            <AppText variant="label" color="primary">
              Eu sou
            </AppText>
            <View style={styles.genderRow}>
              <GenderOption
                testID="gender-male"
                label="Homem"
                description="Crio encontros"
                icon="man-outline"
                selected={gender === 'male'}
                onPress={() => setGender('male')}
              />
              <GenderOption
                testID="gender-female"
                label="Mulher"
                description="Confirmo interesse"
                icon="woman-outline"
                selected={gender === 'female'}
                onPress={() => setGender('female')}
              />
            </View>
            {errors.gender && (
              <AppText variant="caption" color="danger">
                {errors.gender}
              </AppText>
            )}
          </View>
        </>
      )}

      <TextField
        testID="signup-phone"
        label="Celular"
        placeholder="(17) 98765-4321"
        value={phone}
        onChangeText={(t) => setPhone(formatPhoneBR(t))}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        leftIcon="call-outline"
        error={errors.phone}
      />

      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setMode(isSignup ? 'login' : 'signup');
          setErrors({});
        }}
        style={styles.switch}>
        <AppText color="textMuted">{isSignup ? 'Já tem conta?' : 'Ainda não tem conta?'}</AppText>
        <AppText color="primary" style={styles.bold}>
          {isSignup ? 'Entrar' : 'Criar conta'}
        </AppText>
      </Pressable>
    </Screen>
  );
}

function GenderOption({
  label,
  description,
  icon,
  selected,
  onPress,
  testID,
}: {
  label: string;
  description: string;
  icon: 'man-outline' | 'woman-outline';
  selected: boolean;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.gender, selected && styles.genderSelected]}>
      <View style={[styles.genderIcon, selected && styles.genderIconSelected]}>
        <Icon name={icon} size={24} color={selected ? 'primary' : 'textSubtle'} />
      </View>
      <AppText variant="subtitle" color={selected ? 'primary' : 'text'}>
        {label}
      </AppText>
      <AppText variant="caption" color="textMuted">
        {description}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  genderBlock: { gap: spacing.sm },
  genderRow: { flexDirection: 'row', gap: spacing.md },
  gender: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  genderSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft, ...shadows.glow },
  genderIcon: {
    width: 52,
    height: 52,
    marginBottom: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.border,
  },
  genderIconSelected: { borderColor: colors.primary },
  switch: { flexDirection: 'row', justifyContent: 'center', gap: spacing.xs, paddingVertical: spacing.sm },
  bold: { fontFamily: fonts.sansSemiBold },
});
