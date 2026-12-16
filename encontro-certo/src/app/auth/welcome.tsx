import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Wordmark } from '@/components/brand';
import { AppText, Button, GoldDivider, Icon, type IconName } from '@/components/ui';
import { PILOT_CITY } from '@/config';
import { sessionActions } from '@/store/session';
import { colors, fonts, maxContentWidth, spacing } from '@/theme';

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'restaurant-outline', title: 'Ele reserva a mesa', text: 'Escolhe uma das casas selecionadas, a data, a hora e as vagas.' },
  { icon: 'heart-outline', title: 'Ela confirma interesse', text: 'Envia uma das fotos do perfil para o anfitrião.' },
  { icon: 'chatbubbles-outline', title: 'Aceitou? Chat liberado', text: 'A conversa abre na hora para combinarem os detalhes.' },
];

export default function WelcomeScreen() {
  const router = useRouter();

  const explore = () => {
    sessionActions.markWelcomeSeen();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const signUp = () => {
    sessionActions.markWelcomeSeen();
    router.replace('/auth/signup');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.hero}>
            <Wordmark size="lg" align="center" />
            <View style={styles.city}>
              <Icon name="location" size={12} color="primary" />
              <AppText variant="label" color="textSubtle">
                {PILOT_CITY}
              </AppText>
            </View>
            <GoldDivider style={styles.divider} />
            <AppText align="center" style={styles.headline}>
              Jantares exclusivos com pessoas verificadas.
            </AppText>
            <AppText color="textMuted" align="center" style={styles.tagline}>
              Menos conversa infinita, mais encontro de verdade — nas casas mais exclusivas de Rio Preto.
            </AppText>
          </View>

          <View style={styles.steps}>
            {STEPS.map((step, index) => (
              <View key={step.title} style={[styles.step, index > 0 && styles.stepBorder]}>
                <View style={styles.stepIcon}>
                  <Icon name={step.icon} size={20} color="primary" />
                </View>
                <View style={styles.flex}>
                  <AppText variant="subtitle">{step.title}</AppText>
                  <AppText variant="caption" color="textMuted">
                    {step.text}
                  </AppText>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <Button testID="welcome-signup" title="Criar minha conta" size="lg" onPress={signUp} fullWidth />
            <Button
              testID="welcome-explore"
              title="Explorar sem cadastro"
              variant="secondary"
              onPress={explore}
              fullWidth
            />
            <View style={styles.secure}>
              <Icon name="lock-closed-outline" size={13} color="textSubtle" />
              <AppText variant="caption" color="textSubtle" align="center" style={styles.flexShrink}>
                Navegue à vontade. Para participar, verifique o telefone e envie 3 fotos.
              </AppText>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    backgroundImage: 'linear-gradient(to bottom, #131A2B 0%, #0A0E17 42%, #05070A 100%)',
  },
  scroll: { flexGrow: 1 },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  hero: { alignItems: 'center', gap: spacing.md, marginTop: spacing.xl },
  divider: { width: 180, alignSelf: 'center', marginVertical: spacing.xs },
  city: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: -spacing.xs },
  headline: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 31, maxWidth: 320 },
  tagline: { maxWidth: 320 },
  steps: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: 'rgba(5, 7, 10, 0.55)',
    paddingHorizontal: spacing.lg,
  },
  step: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', paddingVertical: spacing.md },
  stepBorder: { borderTopWidth: 1, borderTopColor: colors.hairline },
  stepIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1, gap: 2 },
  flexShrink: { flexShrink: 1 },
  actions: { gap: spacing.md },
  secure: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: spacing.sm },
});
