import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, Icon, type IconName } from '@/components/ui';
import { sessionActions } from '@/store/session';
import { colors, maxContentWidth, radius, spacing } from '@/theme';

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'restaurant', title: 'Ele cria o encontro', text: 'Escolhe um restaurante parceiro, data, hora e vagas.' },
  { icon: 'heart', title: 'Ela confirma interesse', text: 'Envia uma das fotos do perfil para o anfitrião.' },
  { icon: 'chatbubbles', title: 'Aceitou? Chat liberado', text: 'A conversa abre na hora para combinarem os detalhes.' },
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
      <View style={styles.container}>
        <View style={styles.hero}>
          <View style={styles.logo}>
            <Icon name="wine" size={40} color="textOnPrimary" />
          </View>
          <AppText variant="display" color="textOnPrimary" align="center">
            Encontro Certo
          </AppText>
          <AppText color="primarySoft" align="center" style={styles.tagline}>
            Jantares reais com gente verificada. Menos conversa infinita, mais encontro de verdade.
          </AppText>
        </View>

        <View style={styles.steps}>
          {STEPS.map((step) => (
            <View key={step.title} style={styles.step}>
              <View style={styles.stepIcon}>
                <Icon name={step.icon} size={20} color="primary" />
              </View>
              <View style={styles.flex}>
                <AppText variant="bodyStrong" color="textOnPrimary">
                  {step.title}
                </AppText>
                <AppText variant="caption" color="primarySoft">
                  {step.text}
                </AppText>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Button testID="welcome-signup" title="Criar minha conta" variant="secondary" size="lg" onPress={signUp} fullWidth />
          <Button
            testID="welcome-explore"
            title="Explorar sem cadastro"
            variant="light"
            onPress={explore}
            fullWidth
          />
          <AppText variant="caption" color="primarySoft" align="center">
            Você pode ver feed, restaurantes e encontros livremente. Para participar é preciso verificar o telefone
            e enviar 3 fotos.
          </AppText>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    padding: spacing.xl,
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  hero: { alignItems: 'center', gap: spacing.md, marginTop: spacing.xxl },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagline: { maxWidth: 320 },
  steps: { gap: spacing.md },
  step: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  stepIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1, gap: 2 },
  actions: { gap: spacing.sm },
});
