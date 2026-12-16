import type { Chat, DateEvent, InterestRequest, Message } from '@/domain/types';

/**
 * Eventos emitidos pelo backend mock. Em produção equivalem a push
 * notifications / websockets.
 */
export type ServerEvent =
  | { type: 'event.created'; event: DateEvent }
  | { type: 'request.created'; request: InterestRequest }
  | { type: 'request.responded'; request: InterestRequest; chatId?: string }
  | { type: 'message.sent'; message: Message; chat: Chat };

type Listener = (event: ServerEvent) => void;

const listeners = new Set<Listener>();

export const serverBus = {
  emit(event: ServerEvent) {
    // Assíncrono para não executar listeners no meio de uma mutação.
    setTimeout(() => listeners.forEach((l) => l(event)), 0);
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
