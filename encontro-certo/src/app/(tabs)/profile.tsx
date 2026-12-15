import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { showToast } from '@/components/feedback';
import { PhotoGrid } from '@/components/media';
import { AppText, Avatar, Badge, Button, Card, Dialog, Screen, SectionHeader, TabHeader, TextField } from '@/components/ui';
import { config } from '@/config';
import { MAX_PHOTOS, MIN_PHOTOS } from '@/domain/rules';
import { RequirementsChecklist, useRequirements } from '@/features/auth';
import { EventListItem, useHostedEvents } from '@/features/events';
import { DemoToolsCard } from '@/features/profile/DemoToolsCard';
import { useSentRequests } from '@/features/requests';
import { authService, userService } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { spacing } from '@/theme';
import { maskPhone } from '@/utils/phone';

export default function ProfileScreen() {
  const status = useRequirements();
  const { user } = status;

  return (
    <Screen scroll keyboardAware>
      <TabHeader title="Perfil" />
      {user ? <LoggedProfile /> : <GuestProfile />}
      {config.demoTools && <DemoToolsCard />}
    </Screen>
  );
}

function GuestProfile() {
  const router = useRouter();
  return (
    <Card style={styles.guest}>
      <Avatar name="?" size={72} />
      <AppText variant="title" align="center">
        Você está navegando como visitante
      </AppText>
      <AppText color="textMuted" align="center">
        Veja encontros e restaurantes à vontade. Para participar, crie sua conta com telefone verificado e 3 fotos.
      </AppText>
      <Button title="Criar conta" icon="person-add" onPress={() => router.push('/auth/signup')} fullWidth />
      <Button
        title="Já tenho conta"
        variant="ghost"
        onPress={() => router.push({ pathname: '/auth/signup', params: { mode: 'login' } })}
        fullWidth
      />
    </Card>
  );
}

function LoggedProfile() {
  const router = useRouter();
  const status = useRequirements();
  const user = status.user!;
  const hosted = useHostedEvents();
  const sent = useSentRequests();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const savePhotos = async (photos: string[]) => {
    try {
      await userService.updatePhotos(photos);
    } catch (error) {
      showToast({ title: 'Não foi possível salvar', message: errorMessage(error), tone: 'error' });
    }
  };

  return (
    <>
      <Card style={styles.header}>
        <Avatar uri={user.photos[0]} name={user.name} size={72} ring={status.isComplete} />
        <View style={styles.flex}>
          <AppText variant="title">
            {user.name}, {user.age}
          </AppText>
          <AppText color="textMuted">{user.gender === 'male' ? 'Homem · cria encontros' : 'Mulher · confirma interesse'}</AppText>
          <View style={styles.badges}>
            <Badge
              label={user.phoneVerified ? `${maskPhone(user.phone)} verificado` : 'Telefone não verificado'}
              tone={user.phoneVerified ? 'success' : 'warning'}
              icon={user.phoneVerified ? 'shield-checkmark' : 'alert-circle'}
            />
          </View>
        </View>
      </Card>

      {!status.isComplete && (
        <Card style={styles.block}>
          <SectionHeader title="Complete seu cadastro" subtitle="Necessário para criar encontros, confirmar interesse e conversar." />
          <RequirementsChecklist status={status} />
        </Card>
      )}

      <Card style={styles.block}>
        <SectionHeader
          title="Minhas fotos"
          subtitle={`${user.photos.length}/${MAX_PHOTOS} · mínimo ${MIN_PHOTOS}. Toque em uma foto para torná-la principal ou remover.`}
        />
        <PhotoGrid photos={user.photos} onChange={savePhotos} min={MIN_PHOTOS} max={MAX_PHOTOS} />
        {user.photos.length < MIN_PHOTOS && (
          <AppText variant="caption" color="danger">
            Com menos de {MIN_PHOTOS} fotos as ações de encontro, interesse e chat ficam bloqueadas.
          </AppText>
        )}
      </Card>

      <BioCard key={user.id} initialBio={user.bio ?? ''} />

      {user.gender === 'male' ? (
        <View style={styles.block}>
          <SectionHeader
            title="Meus encontros"
            actionLabel={hosted.length ? 'Criar novo' : undefined}
            onAction={() => router.navigate('/create')}
          />
          {hosted.length === 0 ? (
            <AppText color="textMuted">Você ainda não criou encontros.</AppText>
          ) : (
            hosted.map((v) => (
              <EventListItem key={v.event.id} view={v} onPress={() => router.push(`/event/${v.event.id}`)} />
            ))
          )}
        </View>
      ) : (
        <View style={styles.block}>
          <SectionHeader title="Meus interesses" />
          {sent.length === 0 ? (
            <AppText color="textMuted">Você ainda não confirmou interesse em encontros.</AppText>
          ) : (
            sent.map((v) => (
              <EventListItem
                key={v.request.id}
                view={v.eventView}
                showHost
                onPress={() => router.push(`/event/${v.eventView.event.id}`)}
              />
            ))
          )}
        </View>
      )}

      <Button title="Sair da conta" variant="outline" icon="log-out-outline" onPress={() => setConfirmLogout(true)} />

      <Dialog
        visible={confirmLogout}
        icon="log-out-outline"
        title="Sair da conta?"
        message="Você continua podendo navegar como visitante. Para entrar de novo, basta confirmar seu telefone por SMS."
        onDismiss={() => setConfirmLogout(false)}
        actions={[
          {
            label: 'Sair',
            variant: 'danger',
            onPress: () => {
              setConfirmLogout(false);
              authService.signOut();
            },
          },
          { label: 'Cancelar', variant: 'ghost', onPress: () => setConfirmLogout(false) },
        ]}
      />
    </>
  );
}

function BioCard({ initialBio }: { initialBio: string }) {
  const [bio, setBio] = useState(initialBio);
  const [saved, setSaved] = useState(initialBio);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const user = await userService.updateProfile({ bio });
      setSaved(user.bio ?? '');
      showToast({ title: 'Perfil atualizado', tone: 'success' });
    } catch (error) {
      showToast({ title: 'Não foi possível salvar', message: errorMessage(error), tone: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card style={styles.block}>
      <SectionHeader title="Sobre você" />
      <TextField
        placeholder="Conte algo sobre você (aparece no seu perfil)"
        value={bio}
        onChangeText={setBio}
        multiline
        maxLength={200}
        hint={`${bio.length}/200`}
      />
      <Button
        title="Salvar"
        variant="secondary"
        size="sm"
        onPress={save}
        loading={saving}
        disabled={bio.trim() === saved}
        style={styles.alignStart}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  guest: { alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xs },
  block: { gap: spacing.md },
  alignStart: { alignSelf: 'flex-start' },
});
