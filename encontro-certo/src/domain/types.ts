/**
 * Tipos de domínio do Encontro Certo.
 * São compartilhados entre o app (UI) e o backend mock, e servem de contrato
 * para a futura API real.
 */

export type Gender = 'male' | 'female';

export interface User {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  bio?: string;
  /** Telefone apenas com dígitos (DDD + número). */
  phone: string;
  phoneVerified: boolean;
  /** URIs das fotos de perfil. O índice 0 é a foto principal. */
  photos: string[];
  /** Usuários fictícios criados pelos mocks. */
  isMock?: boolean;
  createdAt: string;
}

export type PriceLevel = 1 | 2 | 3 | 4;

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  neighborhood: string;
  city: string;
  address: string;
  priceLevel: PriceLevel;
  /** Nota média (só quando vier de avaliações reais; o piloto não exibe nota inventada). */
  rating?: number;
  description: string;
  /**
   * Fotos do restaurante, a primeira é a capa. Na API real serão URLs; no piloto
   * são chaves de imagens embutidas no app (ver `features/restaurants/photos.ts`).
   */
  photos: string[];
  /** Perfil do Instagram (sem @), usado para crédito das fotos e link. */
  instagram?: string;
  /** Nome de ícone Ionicons usado quando não há foto. */
  icon: string;
  coverColor: string;
}

export type EventStatus = 'active' | 'cancelled';

/** Um "encontro": jantar criado por um homem em um restaurante cadastrado. */
export interface DateEvent {
  id: string;
  hostId: string;
  restaurantId: string;
  /** Data/hora de início em ISO 8601. */
  startsAt: string;
  /** Total de vagas oferecidas. */
  slots: number;
  note?: string;
  status: EventStatus;
  createdAt: string;
}

export type RequestStatus = 'pending' | 'accepted' | 'declined';

/** Solicitação de interesse enviada por uma mulher para um encontro. */
export interface InterestRequest {
  id: string;
  eventId: string;
  hostId: string;
  requesterId: string;
  /** Foto (uma das fotos de cadastro dela) enviada junto com o interesse. */
  photoUri: string;
  status: RequestStatus;
  createdAt: string;
  respondedAt?: string;
}

export interface Chat {
  id: string;
  eventId: string;
  requestId: string;
  hostId: string;
  guestId: string;
  createdAt: string;
  /** Última leitura de cada participante (userId -> ISO). */
  lastReadAt: Record<string, string>;
}

export type MessageKind = 'text' | 'system';

export interface Message {
  id: string;
  chatId: string;
  /** `null` para mensagens de sistema. */
  senderId: string | null;
  kind: MessageKind;
  text: string;
  createdAt: string;
}

export type AttendanceStatus = 'attended' | 'no_show';

/**
 * Registro interno de presença. No MVP não gera punição: é apenas guardado
 * para uso futuro (reputação, priorização no feed etc.).
 */
export interface AttendanceRecord {
  id: string;
  eventId: string;
  reporterId: string;
  subjectId: string;
  status: AttendanceStatus;
  createdAt: string;
  updatedAt: string;
}

/** Ações que exigem telefone verificado + fotos mínimas. */
export type GatedAction = 'create_event' | 'send_interest' | 'chat';

export type Requirement = 'account' | 'phone' | 'photos';
