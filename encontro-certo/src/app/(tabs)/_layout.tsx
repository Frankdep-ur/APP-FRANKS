import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { Icon, type IconName } from '@/components/ui';
import { useCurrentUser } from '@/features/auth';
import { useUnreadChatsCount } from '@/features/chat';
import { usePendingReceivedCount } from '@/features/requests';
import { colors, fonts } from '@/theme';

// O tab bar sempre envia a cor como string; a tipagem (ColorValue) é mais ampla.
function tabIcon(active: IconName, inactive: IconName) {
  return function TabBarIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <Icon name={focused ? active : inactive} size={size} color={String(color)} />;
  };
}

export default function TabsLayout() {
  const user = useCurrentUser();
  const pending = usePendingReceivedCount();
  const unread = useUnreadChatsCount();
  const activityBadge = pending + unread;
  // Criar encontro é ação masculina: a aba some para mulheres.
  const hideCreate = user?.gender === 'female';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, borderTopWidth: 1 },
        tabBarLabelStyle: { fontSize: 10, fontFamily: fonts.sansMedium, letterSpacing: 0.3 },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Encontros', tabBarIcon: tabIcon('home', 'home-outline') }} />
      <Tabs.Screen
        name="restaurants"
        options={{ title: 'Restaurantes', tabBarIcon: tabIcon('restaurant', 'restaurant-outline') }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Criar',
          href: hideCreate ? null : undefined,
          tabBarIcon: tabIcon('diamond', 'diamond-outline'),
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Atividade',
          tabBarIcon: tabIcon('chatbubbles', 'chatbubbles-outline'),
          tabBarBadge: activityBadge > 0 ? activityBadge : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.primary, color: colors.textOnPrimary, fontFamily: fonts.sansBold },
        }}
      />
      <Tabs.Screen name="profile" options={{ title: 'Perfil', tabBarIcon: tabIcon('person', 'person-outline') }} />
    </Tabs>
  );
}
