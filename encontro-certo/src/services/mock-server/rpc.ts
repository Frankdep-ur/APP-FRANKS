import type { AttendanceStatus } from '@/domain/types';
import { ApiError } from '@/services/errors';

import { mockServer, type CreateEventInput, type SignUpInput } from './server';

/**
 * Tabela de operações da API. É a mesma para os dois modos:
 * - local (testes e desenvolvimento): o app chama direto, no próprio aparelho;
 * - piloto conectado: o servidor (`server/index.ts`) recebe `POST /api/rpc/<op>`
 *   e chama a mesma função com o usuário do token.
 * Cada operação recebe quem está chamando (`actorId`, `null` = visitante) e os argumentos.
 */

function actor(actorId: string | null): string {
  if (!actorId) throw new ApiError('unauthenticated', 'Faça login para continuar.');
  return actorId;
}

export const rpcHandlers = {
  requestSmsCode: (_actorId: string | null, args: { phone: string }) => mockServer.requestSmsCode(args.phone),
  signUp: (_actorId: string | null, args: SignUpInput) => mockServer.signUp(args),
  signIn: (_actorId: string | null, args: { phone: string; code: string }) =>
    mockServer.signIn(args.phone, args.code),
  updatePhotos: (actorId: string | null, args: { photos: string[] }) =>
    mockServer.updatePhotos(actor(actorId), args.photos),
  updateProfile: (actorId: string | null, args: { bio?: string }) =>
    mockServer.updateProfile(actor(actorId), { bio: args.bio }),
  createEvent: (actorId: string | null, args: CreateEventInput) => mockServer.createEvent(actor(actorId), args),
  sendInterest: (actorId: string | null, args: { eventId: string; photoUri: string }) =>
    mockServer.sendInterest(actor(actorId), args),
  respondToRequest: (actorId: string | null, args: { requestId: string; accept: boolean }) =>
    mockServer.respondToRequest(actor(actorId), args),
  sendMessage: (actorId: string | null, args: { chatId: string; text: string }) =>
    mockServer.sendMessage(actor(actorId), args),
  markChatRead: (actorId: string | null, args: { chatId: string }) =>
    mockServer.markChatRead(actor(actorId), args.chatId),
  recordAttendance: (
    actorId: string | null,
    args: { eventId: string; subjectId: string; status: AttendanceStatus; allowBeforeStart?: boolean },
  ) =>
    mockServer.recordAttendance(
      actor(actorId),
      { eventId: args.eventId, subjectId: args.subjectId, status: args.status },
      { allowBeforeStart: args.allowBeforeStart },
    ),
} satisfies Record<string, (actorId: string | null, args: never) => unknown>;

export type RpcName = keyof typeof rpcHandlers;
export type RpcArgs<K extends RpcName> = Parameters<(typeof rpcHandlers)[K]>[1];
export type RpcResult<K extends RpcName> = ReturnType<(typeof rpcHandlers)[K]>;

/** Operações que criam a sessão (o servidor devolve um token junto). */
export const AUTH_OPERATIONS: readonly RpcName[] = ['signUp', 'signIn'];

export function isRpcName(value: string): value is RpcName {
  return Object.prototype.hasOwnProperty.call(rpcHandlers, value);
}

/** Executa uma operação pelo nome (usado pelo modo local e pelo servidor). */
export function runRpc<K extends RpcName>(op: K, actorId: string | null, args: RpcArgs<K>): RpcResult<K> {
  const handler = rpcHandlers[op] as (actorId: string | null, args: RpcArgs<K>) => RpcResult<K>;
  return handler(actorId, args);
}
