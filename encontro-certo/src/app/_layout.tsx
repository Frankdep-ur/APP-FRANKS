import { DefaultTheme, Stack, ThemeProvider, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { ToastHost } from '@/components/feedback';
import { GateProvider } from '@/features/auth';
import { NotificationsListener } from '@/features/notifications/NotificationsListener';
import { bootstrapApp } from '@/services/bootstrap';
import { sessionStore } from '@/store/session';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    bootstrapApp()
      .catch((error) => console.warn('[bootstrap]', error))
      .finally(() => {
        setReady(true);
        SplashScreen.hideAsync();
      });
  }, []);

  if (!ready) return null;

  return (
    <ThemeProvider value={navigationTheme}>
      <GateProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerTintColor: colors.primary,
            headerTitleStyle: { color: colors.text, fontWeight: '700' },
            headerStyle: { backgroundColor: colors.background },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.background },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Início' }} />
          <Stack.Screen name="auth/welcome" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
          <Stack.Screen name="auth/signup" options={{ title: 'Sua conta' }} />
          <Stack.Screen name="auth/verify" options={{ title: 'Verificação' }} />
          <Stack.Screen name="auth/photos" options={{ title: 'Suas fotos' }} />
          <Stack.Screen name="event/[id]" options={{ title: 'Encontro' }} />
          <Stack.Screen name="restaurant/[id]" options={{ title: 'Restaurante' }} />
          <Stack.Screen name="request/[id]" options={{ title: 'Solicitação' }} />
          <Stack.Screen name="chat/[id]" options={{ title: 'Conversa' }} />
          <Stack.Screen name="interest/[eventId]" options={{ title: 'Confirmar interesse', presentation: 'modal' }} />
        </Stack>
        <WelcomeOnFirstLaunch />
        <NotificationsListener />
        <ToastHost />
      </GateProvider>
    </ThemeProvider>
  );
}

/** Mostra as boas-vindas uma única vez; depois o app abre direto no feed. */
function WelcomeOnFirstLaunch() {
  const router = useRouter();
  useEffect(() => {
    if (!sessionStore.getState().welcomeSeen) router.push('/auth/welcome');
  }, [router]);
  return null;
}
