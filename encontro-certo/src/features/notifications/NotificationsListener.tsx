import { usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';

import { showToast } from '@/components/feedback';
import { getServerState } from '@/services/api';
import { serverBus } from '@/services/mock-server/bus';
import { sessionStore } from '@/store/session';
import { firstName } from '@/utils/text';

/**
 * Converte eventos do backend em avisos in-app para o usuário logado.
 * Num app real, isto viria de push notifications / websocket.
 */
export function NotificationsListener() {
  const pathname = usePathname();
  const pathRef = useRef(pathname);

  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    return serverBus.subscribe((event) => {
      const me = sessionStore.getState().currentUserId;
      if (!me) return;
      const state = getServerState();

      switch (event.type) {
        case 'request.created': {
          const { request } = event;
          if (request.hostId !== me) return;
          const requester = state.users[request.requesterId];
          showToast({
            title: `${firstName(requester?.name ?? 'Alguém')} quer jantar com você`,
            message: 'Veja as fotos dela e responda.',
            avatarUri: request.photoUri,
            href: `/request/${request.id}`,
          });
          return;
        }
        case 'request.responded': {
          const { request, chatId } = event;
          if (request.requesterId !== me) return;
          const host = state.users[request.hostId];
          const name = firstName(host?.name ?? 'O anfitrião');
          if (request.status === 'accepted' && chatId) {
            showToast({
              title: `${name} aceitou seu interesse! 🎉`,
              message: 'O chat foi liberado. Toque para conversar.',
              avatarUri: host?.photos[0],
              tone: 'success',
              href: `/chat/${chatId}`,
            });
          } else if (request.status === 'declined') {
            showToast({ title: `${name} recusou desta vez`, message: 'Há outros encontros esperando por você.' });
          }
          return;
        }
        case 'message.sent': {
          const { message, chat } = event;
          if (message.senderId === me || (chat.hostId !== me && chat.guestId !== me)) return;
          if (pathRef.current === `/chat/${chat.id}`) return;
          const sender = message.senderId ? state.users[message.senderId] : undefined;
          showToast({
            title: firstName(sender?.name ?? 'Nova mensagem'),
            message: message.text,
            avatarUri: sender?.photos[0],
            href: `/chat/${chat.id}`,
          });
          return;
        }
        default:
          return;
      }
    });
  }, []);

  return null;
}
