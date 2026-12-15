import { slotsLeft } from '@/domain/rules';
import { MOCK_WOMEN_IDS } from '@/mocks/users';
import { fillName, GENERIC_REPLIES, GUEST_GREETINGS, HOST_GREETINGS, pick } from '@/mocks/chatReplies';
import { firstName } from '@/utils/text';

import { serverBus, type ServerEvent } from './bus';
import { db } from './db';
import { mockServer } from './server';

/**
 * Simula o "outro lado" do app sem backend real:
 * - homem fictício aceita o interesse enviado pela usuária;
 * - mulheres fictícias demonstram interesse nos encontros criados pelo usuário;
 * - pessoas fictícias mandam e respondem mensagens no chat.
 */

const timers = new Set<ReturnType<typeof setTimeout>>();

function later(ms: number, fn: () => void) {
  const t = setTimeout(() => {
    timers.delete(t);
    try {
      fn();
    } catch (error) {
      // Situações esperadas (ex.: vagas preenchidas nesse meio tempo).
      console.log('[simulador]', error instanceof Error ? error.message : error);
    }
  }, ms);
  timers.add(t);
}

const isMock = (userId: string) => Boolean(db.getState().users[userId]?.isMock);
const jitter = (base: number) => base + Math.round(Math.random() * 1500);

function onEvent(event: ServerEvent) {
  const state = db.getState();

  switch (event.type) {
    case 'request.created': {
      const { request } = event;
      // Usuária real pediu para participar do encontro de um homem fictício.
      if (!isMock(request.hostId) || isMock(request.requesterId)) return;
      later(jitter(3500), () => {
        const current = db.getState();
        const evt = current.events[request.eventId];
        const accept = Boolean(evt) && slotsLeft(evt, Object.values(current.requests)) > 0;
        const { chat } = mockServer.respondToRequest(request.hostId, { requestId: request.id, accept });
        if (chat) {
          const guest = current.users[request.requesterId];
          later(jitter(2000), () =>
            mockServer.sendMessage(request.hostId, {
              chatId: chat.id,
              text: fillName(pick(HOST_GREETINGS), firstName(guest?.name ?? '')),
            }),
          );
        }
      });
      return;
    }

    case 'event.created': {
      const { event: created } = event;
      // Usuário real criou um encontro: algumas mulheres fictícias se interessam.
      if (isMock(created.hostId)) return;
      const candidates = [...MOCK_WOMEN_IDS].sort(() => Math.random() - 0.5).slice(0, 2);
      candidates.forEach((womanId, index) => {
        later(jitter(4000 + index * 6000), () => {
          const woman = db.getState().users[womanId];
          if (!woman) return;
          // Envia a foto principal (rosto), como a maioria das pessoas faria.
          mockServer.sendInterest(womanId, { eventId: created.id, photoUri: woman.photos[0] });
        });
      });
      return;
    }

    case 'request.responded': {
      const { request, chatId } = event;
      // Usuário real aceitou uma mulher fictícia: ela manda a primeira mensagem.
      if (!chatId || isMock(request.hostId) || !isMock(request.requesterId)) return;
      later(jitter(2500), () =>
        mockServer.sendMessage(request.requesterId, { chatId, text: pick(GUEST_GREETINGS) }),
      );
      return;
    }

    case 'message.sent': {
      const { message, chat } = event;
      if (!message.senderId || isMock(message.senderId)) return;
      const otherId = chat.hostId === message.senderId ? chat.guestId : chat.hostId;
      if (!isMock(otherId) || !state.users[otherId]) return;
      later(jitter(2500), () => mockServer.sendMessage(otherId, { chatId: chat.id, text: pick(GENERIC_REPLIES) }));
      return;
    }
  }
}

let unsubscribe: (() => void) | null = null;

export const simulator = {
  /** `isEnabled` é consultado a cada evento (o usuário pode desligar na tela de perfil). */
  start(isEnabled: () => boolean) {
    if (unsubscribe) return;
    unsubscribe = serverBus.subscribe((event) => {
      if (isEnabled()) onEvent(event);
    });
  },
  stop() {
    unsubscribe?.();
    unsubscribe = null;
    this.cancelPending();
  },
  cancelPending() {
    timers.forEach(clearTimeout);
    timers.clear();
  },
};
