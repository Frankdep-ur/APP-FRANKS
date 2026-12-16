import type { DateEvent } from '@/domain/types';
import type { CreateEventInput } from '@/services/mock-server/server';

import { call } from './client';

export type { CreateEventInput };

export const eventService = {
  create(input: CreateEventInput): Promise<DateEvent> {
    return call('createEvent', input);
  },
};
