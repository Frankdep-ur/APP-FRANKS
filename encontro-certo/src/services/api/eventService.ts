import type { DateEvent } from '@/domain/types';
import { mockServer, type CreateEventInput } from '@/services/mock-server/server';

import { authenticatedUserId, request } from './client';

export type { CreateEventInput };

export const eventService = {
  create(input: CreateEventInput): Promise<DateEvent> {
    return request(() => mockServer.createEvent(authenticatedUserId(), input));
  },
};
