import type { Message } from '@/domain/types';

import { call } from './client';

export const chatService = {
  send(chatId: string, text: string): Promise<Message> {
    return call('sendMessage', { chatId, text }, 120);
  },

  markRead(chatId: string): Promise<void> {
    return call('markChatRead', { chatId }, 0);
  },
};
