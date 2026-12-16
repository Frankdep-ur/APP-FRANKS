import { config, isRemoteBackend } from '@/config';
import { runRpc, type RpcArgs, type RpcName, type RpcResult } from '@/services/mock-server/rpc';
import { sessionStore } from '@/store/session';

import { remoteRpc } from './remote';

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Chama uma operação da API. No piloto conectado vai para o servidor; no modo
 * local roda o backend dentro do aparelho, com uma latência simulada.
 */
export async function call<K extends RpcName>(
  op: K,
  args: RpcArgs<K>,
  latencyMs: number = config.mockLatencyMs,
): Promise<RpcResult<K>> {
  if (isRemoteBackend) return remoteRpc(op, args);
  await delay(latencyMs);
  return runRpc(op, sessionStore.getState().currentUserId, args);
}
