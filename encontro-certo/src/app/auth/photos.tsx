import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { showToast } from '@/components/feedback';
import { PhotoGrid } from '@/components/media';
import { AppText, Button, EmptyState, Icon, PageHeading, Screen } from '@/components/ui';
import { config, isRemoteBackend } from '@/config';
import { MAX_PHOTOS, MIN_PHOTOS } from '@/domain/rules';
import { useExitAuthFlow, useRequirements } from '@/features/auth';
import { samplePhotosFor } from '@/mocks/users';
import { userService } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { colors, fonts, gradients, radius, spacing } from '@/theme';

const TIPS = [
  'A primeira foto é a principal: rosto visível e boa luz.',
  'Mostre seu estilo: um hobby, uma viagem, um prato favorito.',
  'Evite óculos escuros em todas e fotos em grupo como principal.',
];

/** Passo 3: upload de 3 a 5 fotos (mínimo 3 para liberar as ações). */
export default function PhotosScreen() {
  const router = useRouter();
  const exitFlow = useExitAuthFlow();
  const { flow } = useLocalSearchParams<{ flow?: string }>();
  const status = useRequirements();
  const [saving, setSaving] = useState(false);
  const user = status.user;

  if (!user) {
    return (
      <Screen edges={[]}>
        <EmptyState
          icon="person-circle-outline"
          title="Crie sua conta primeiro"
          description="As fotos ficam vinculadas ao seu cadastro com telefone verificado."
          actionLabel="Criar conta"
          onAction={() => router.replace('/auth/signup')}
        />
      </Screen>
    );
  }

  const count = user.photos.length;
  const missing = Math.max(0, MIN_PHOTOS - count);
  // Cadastro: sai das telas "Sua conta" e "Suas fotos". Fora dele: só esta tela.
  const leave = () => exitFlow(flow === 'signup' ? 2 : 1);

  const save = async (photos: string[]) => {
    setSaving(true);
    try {
      await userService.updatePhotos(photos);
    } catch (error) {
      showToast({ title: 'Não foi possível salvar', message: errorMessage(error), tone: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const fillSamples = () => {
    const samples = samplePhotosFor(user.gender).filter((p) => !user.photos.includes(p));
    save([...user.photos, ...samples].slice(0, Math.max(MIN_PHOTOS, count)));
  };

  const finish = () => {
    showToast({ title: 'Perfil completo!', message: 'Agora você pode participar dos encontros.', tone: 'success' });
    leave();
  };

  return (
    <Screen
      scroll
      edges={[]}
      footer={
        <View style={styles.footer}>
          <Button
            testID="photos-finish"
            title={missing > 0 ? `Adicione mais ${missing} ${missing === 1 ? 'foto' : 'fotos'}` : 'Concluir'}
            icon={missing > 0 ? 'images-outline' : 'checkmark-circle-outline'}
            disabled={missing > 0}
            loading={saving}
            onPress={finish}
            fullWidth
            size="lg"
          />
          <Button testID="photos-later" title="Fazer isso depois" variant="ghost" onPress={leave} fullWidth />
        </View>
      }>
      <PageHeading
        eyebrow={flow === 'signup' ? 'Passo 3 de 3 · Galeria' : 'Sua galeria'}
        title="Fotos de encontro"
        description={`Envie de ${MIN_PHOTOS} a ${MAX_PHOTOS} fotos. Sem as ${MIN_PHOTOS} fotos você continua navegando, mas não pode criar encontros, confirmar interesse nem conversar.`}
      />

      <View style={styles.progressBlock}>
        <View style={styles.progressRow}>
          <AppText variant="label" color="textSubtle">
            {missing > 0 ? `Faltam ${missing} ${missing === 1 ? 'foto' : 'fotos'}` : 'Perfil completo'}
          </AppText>
          <AppText color={missing > 0 ? 'primary' : 'success'} style={styles.count}>
            {count}
            <AppText color="textSubtle" style={styles.countTotal}>
              /{MAX_PHOTOS}
            </AppText>
          </AppText>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${(Math.min(count, MAX_PHOTOS) / MAX_PHOTOS) * 100}%` }]} />
          <View style={[styles.minMarker, { left: `${(MIN_PHOTOS / MAX_PHOTOS) * 100}%` }]} />
        </View>
      </View>

      <PhotoGrid photos={user.photos} onChange={save} min={MIN_PHOTOS} max={MAX_PHOTOS} disabled={saving} />

      {/* No piloto conectado os perfis são reais: só fotos da própria galeria. */}
      {config.demoTools && !isRemoteBackend && missing > 0 && (
        <Button
          testID="photos-demo-fill"
          title="Usar fotos de exemplo (demonstração)"
          variant="outline"
          size="sm"
          icon="sparkles-outline"
          onPress={fillSamples}
        />
      )}

      <View style={styles.tips}>
        <AppText variant="label" color="primary">
          Dicas para se destacar
        </AppText>
        {TIPS.map((tip) => (
          <View key={tip} style={styles.tip}>
            <Icon name="diamond-outline" size={14} color="primary" />
            <AppText variant="caption" color="textMuted" style={styles.flex}>
              {tip}
            </AppText>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.xs },
  flex: { flex: 1 },
  progressBlock: { gap: spacing.sm },
  progressRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  count: { fontFamily: fonts.serifSemiBold, fontSize: 22, lineHeight: 26 },
  countTotal: { fontFamily: fonts.serif, fontSize: 15 },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.surfaceMuted,
    overflow: 'visible',
  },
  progressFill: { height: 4, borderRadius: 2, backgroundImage: gradients.gold },
  minMarker: {
    position: 'absolute',
    top: -4,
    width: 1,
    height: 12,
    backgroundColor: colors.primaryLight,
    opacity: 0.6,
  },
  tips: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tip: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', paddingTop: 2 },
});
