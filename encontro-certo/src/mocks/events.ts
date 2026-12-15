import type { DateEvent, InterestRequest } from '@/domain/types';
import { addDays, startOfDay } from '@/utils/date';

/**
 * Encontros e solicitações iniciais. As datas são relativas ao momento em que
 * o seed é gerado, para que o feed sempre tenha encontros futuros.
 */

interface EventSeed {
  id: string;
  hostId: string;
  restaurantId: string;
  dayOffset: number;
  time: string;
  slots: number;
  note?: string;
}

const EVENT_SEEDS: EventSeed[] = [
  { id: 'evt_seed_1', hostId: 'user_rafael', restaurantId: 'rest_bella_notte', dayOffset: 0, time: '21:00', slots: 2, note: 'Jantar tranquilo, sem pressa. Eu reservo a mesa.' },
  { id: 'evt_seed_2', hostId: 'user_lucas', restaurantId: 'rest_sushi_kaze', dayOffset: 1, time: '20:00', slots: 1, note: 'Omakase no balcão — quem topa experimentar tudo?' },
  { id: 'evt_seed_3', hostId: 'user_bruno', restaurantId: 'rest_terroir', dayOffset: 1, time: '19:30', slots: 3, note: 'Degustação de vinhos naturais e muita conversa.' },
  { id: 'evt_seed_4', hostId: 'user_thiago', restaurantId: 'rest_casa_mar', dayOffset: 2, time: '20:30', slots: 2 },
  { id: 'evt_seed_5', hostId: 'user_marcelo', restaurantId: 'rest_lumiere', dayOffset: 3, time: '20:00', slots: 1, note: 'Clássico francês. Dress code: o que te deixar confortável.' },
  { id: 'evt_seed_6', hostId: 'user_diego', restaurantId: 'rest_la_luna', dayOffset: 4, time: '19:00', slots: 3, note: 'Tacos e margaritas para quebrar o gelo!' },
  { id: 'evt_seed_7', hostId: 'user_rafael', restaurantId: 'rest_cafe_aurora', dayOffset: 5, time: '11:00', slots: 2, note: 'Brunch sem pressa — encontro diurno.' },
  { id: 'evt_seed_8', hostId: 'user_lucas', restaurantId: 'rest_emporio_verde', dayOffset: 6, time: '20:00', slots: 2 },
];

/** Solicitações entre usuários fictícios, para que as vagas restantes variem. */
type RequestSeed = Pick<InterestRequest, 'eventId' | 'requesterId' | 'status'> & { photoIndex: number };

const REQUEST_SEEDS: RequestSeed[] = [
  { eventId: 'evt_seed_3', requesterId: 'user_juliana', status: 'accepted', photoIndex: 0 },
  { eventId: 'evt_seed_3', requesterId: 'user_larissa', status: 'accepted', photoIndex: 0 },
  { eventId: 'evt_seed_6', requesterId: 'user_camila', status: 'accepted', photoIndex: 0 },
  { eventId: 'evt_seed_4', requesterId: 'user_fernanda', status: 'pending', photoIndex: 0 },
  { eventId: 'evt_seed_2', requesterId: 'user_beatriz', status: 'declined', photoIndex: 0 },
];

function startsAtFor(seed: EventSeed, now: Date): Date {
  const [h, m] = seed.time.split(':').map(Number);
  const date = addDays(startOfDay(now), seed.dayOffset);
  date.setHours(h, m, 0, 0);
  // Se o horário de "hoje" já passou, empurra para o dia seguinte.
  if (date.getTime() <= now.getTime() + 60 * 60_000) date.setDate(date.getDate() + 1);
  return date;
}

export function buildMockEvents(now: Date = new Date()): DateEvent[] {
  return EVENT_SEEDS.map((seed, index) => ({
    id: seed.id,
    hostId: seed.hostId,
    restaurantId: seed.restaurantId,
    startsAt: startsAtFor(seed, now).toISOString(),
    slots: seed.slots,
    note: seed.note,
    status: 'active',
    createdAt: new Date(now.getTime() - (index + 1) * 3_600_000).toISOString(),
  }));
}

export function buildMockRequests(
  events: DateEvent[],
  photosByUser: Record<string, string[]>,
  now: Date = new Date(),
): InterestRequest[] {
  return REQUEST_SEEDS.flatMap((seed, index) => {
    const event = events.find((e) => e.id === seed.eventId);
    const photos = photosByUser[seed.requesterId];
    if (!event || !photos?.length) return [];
    const createdAt = new Date(now.getTime() - (index + 1) * 1_800_000).toISOString();
    return [
      {
        id: `req_seed_${index + 1}`,
        eventId: event.id,
        hostId: event.hostId,
        requesterId: seed.requesterId,
        photoUri: photos[Math.min(seed.photoIndex, photos.length - 1)],
        status: seed.status,
        createdAt,
        respondedAt: seed.status === 'pending' ? undefined : createdAt,
      },
    ];
  });
}
