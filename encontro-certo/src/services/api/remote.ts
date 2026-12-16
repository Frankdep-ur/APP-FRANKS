import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { AppState, Platform } from 'react-native';

import { config } from '@/config';
import { ApiError, type ApiErrorCode } from '@/services/errors';
import { serverBus, type ServerEvent } from '@/services/mock-server/bus';
import { db, type DbState } from '@/services/mock-server/db';
import type { RpcArgs, RpcName, RpcResult } from '@/services/mock-server/rpc';
import { snapshotFor } from '@/services/mock-server/snapshot';
import { sessionActions, sessionStore } from '@/store/session';

/**
 * Cliente do piloto conectado (config.backend = 'remote').
 *
 * - Ações: `POST /api/rpc/<op>` com o token da sessão. A resposta já traz o
 *   estado novo, então a tela vê o resultado na hora.
 * - Sincronização: `GET /api/sync` em long-polling. O servidor segura a
 *   requisição até algo mudar (ou 25 s) e devolve o recorte do banco que esta
 *   pessoa pode ver, mais os avisos dela (que viram toasts via `serverBus`).
 * - Fotos: reduzidas no aparelho (até 1280 px, JPEG) e enviadas em `/api/upload`.
 */

/** Endereço publicado, usado pelo app nativo quando EXPO_PUBLIC_API_URL não é definido. */
const PUBLISHED_URL = 'https://web-production-02c54488.up.railway.app';
const MAX_PHOTO_SIDE = 1280;
const FIRST_SYNC_TIMEOUT_MS = 8000;

const KNOWN_CODES: readonly ApiErrorCode[] = [
  'unauthenticated',
  'not_found',
  'forbidden',
  'requirements_missing',
  'validation',
  'conflict',
  'invalid_code',
  'code_expired',
  'rate_limited',
  'network',
  'internal',
];

/** Base do servidor: na web, o próprio site; no app nativo, a URL configurada. */
export function apiBase(): string {
  if (config.apiUrl) return config.apiUrl;
  return Platform.OS === 'web' ? '' : PUBLISHED_URL;
}

// ------------------------------------------------------------ fotos: caminho do servidor <-> URL

const isUploadPath = (uri: string) => uri.startsWith('/uploads/');

/** No app nativo, `/uploads/x.jpg` vira URL completa para o expo-image carregar. */
function toDisplayUri(uri: string): string {
  const base = apiBase();
  return base && isUploadPath(uri) ? base + uri : uri;
}

/** Volta uma URL de foto do servidor para o caminho que o servidor guarda. */
export function toServerPhoto(uri: string): string | null {
  if (isUploadPath(uri)) return uri;
  const base = apiBase();
  if (base && uri.startsWith(`${base}/uploads/`)) return uri.slice(base.length);
  return null;
}

function forDisplay(state: DbState): DbState {
  if (!apiBase()) return state;
  return {
    ...state,
    users: Object.fromEntries(
      Object.entries(state.users).map(([id, u]) => [id, { ...u, photos: u.photos.map(toDisplayUri) }]),
    ),
    requests: Object.fromEntries(
      Object.entries(state.requests).map(([id, r]) => [id, { ...r, photoUri: toDisplayUri(r.photoUri) }]),
    ),
  };
}

function eventForDisplay(event: ServerEvent): ServerEvent {
  if (!apiBase() || (event.type !== 'request.created' && event.type !== 'request.responded')) return event;
  return { ...event, request: { ...event.request, photoUri: toDisplayUri(event.request.photoUri) } };
}

// ------------------------------------------------------------ http

interface ApiBody {
  ok: boolean;
  error?: { code?: string; message?: string };
  [key: string]: unknown;
}

function isAbort(error: unknown) {
  return error instanceof Error && error.name === 'AbortError';
}

async function apiFetch(path: string, init: { method?: string; body?: string; signal?: AbortSignal } = {}): Promise<ApiBody> {
  const token = sessionStore.getState().authToken;
  let response: Response;
  try {
    response = await fetch(apiBase() + path, {
      method: init.method ?? 'GET',
      body: init.body,
      signal: init.signal,
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch (error) {
    if (isAbort(error)) throw error;
    throw new ApiError('network', 'Sem conexão com o servidor. Confira a internet e tente de novo.');
  }

  let body: ApiBody;
  try {
    body = (await response.json()) as ApiBody;
  } catch {
    throw new ApiError('network', 'O servidor não respondeu direito. Tente de novo.');
  }
  if (response.ok && body.ok) return body;

  const code = KNOWN_CODES.includes(body.error?.code as ApiErrorCode) ? (body.error!.code as ApiErrorCode) : 'internal';
  // Token que não vale mais (conta apagada, servidor zerado): volta a ser visitante.
  if (response.status === 401 && token && sessionStore.getState().authToken === token) {
    sessionActions.setAuth(null);
    restartSync();
  }
  throw new ApiError(code, body.error?.message ?? 'Algo deu errado. Tente novamente.');
}

// ------------------------------------------------------------ sincronização

interface SyncPayload {
  boot: string;
  version: number;
  state: DbState;
  seq?: number;
  events?: ServerEvent[];
}

let epoch = 0;
let lastBoot = '';
let lastVersion = -1;
let lastSeq = -1;
let controller: AbortController | null = null;
let appStateHooked = false;
let resolveFirstSync: (() => void) | null = null;

function applySync(payload: SyncPayload, payloadEpoch: number) {
  if (payloadEpoch !== epoch) return; // resposta de antes de entrar/sair
  const sameServer = payload.boot === lastBoot;
  if (sameServer && payload.version < lastVersion) return; // resposta atrasada
  lastBoot = payload.boot;
  lastVersion = payload.version;
  db.setState(forDisplay(payload.state));

  if (payload.seq !== undefined) {
    if (lastSeq >= 0) payload.events?.forEach((event) => serverBus.emit(eventForDisplay(event)));
    lastSeq = payload.seq;
  }
  resolveFirstSync?.();
  resolveFirstSync = null;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function pollLoop(loopEpoch: number, signal: AbortSignal) {
  let failures = 0;
  while (loopEpoch === epoch && !signal.aborted) {
    try {
      const body = await apiFetch(`/api/sync?since=${lastVersion}&seq=${lastSeq}&wait=1`, { signal });
      applySync(body as unknown as SyncPayload, loopEpoch);
      failures = 0;
    } catch (error) {
      if (signal.aborted || loopEpoch !== epoch) return;
      if (error instanceof ApiError && error.code === 'unauthenticated') return; // apiFetch já reiniciou
      failures += 1;
      await sleep(Math.min(30_000, 1000 * 2 ** Math.min(failures, 5)));
    }
  }
}

/** Recomeça a sincronização (ao entrar, sair ou voltar para o app). */
function restartSync() {
  epoch += 1;
  lastVersion = -1;
  controller?.abort();
  controller = new AbortController();
  void pollLoop(epoch, controller.signal);
}

/** Liga a sincronização e espera o primeiro estado (ou desiste após alguns segundos). */
export async function startRemoteSync(): Promise<void> {
  if (!appStateHooked) {
    appStateHooked = true;
    // O celular congela a aba/app em segundo plano: ao voltar, busca o estado na hora.
    AppState.addEventListener('change', (status) => {
      if (status === 'active') restartSync();
    });
  }
  const first = new Promise<void>((resolve) => {
    resolveFirstSync = resolve;
  });
  restartSync();
  await Promise.race([first, sleep(FIRST_SYNC_TIMEOUT_MS)]);
}

// ------------------------------------------------------------ operações

export async function remoteRpc<K extends RpcName>(op: K, args: RpcArgs<K>): Promise<RpcResult<K>> {
  const requestEpoch = epoch;
  const body = await apiFetch(`/api/rpc/${op}`, { method: 'POST', body: JSON.stringify(args ?? {}) });
  const sync = body.sync as SyncPayload;
  if (typeof body.token === 'string') {
    const user = body.data as { id: string };
    sessionActions.setAuth({ userId: user.id, token: body.token });
    restartSync();
    applySync(sync, epoch);
  } else {
    applySync(sync, requestEpoch);
  }
  return body.data as RpcResult<K>;
}

export function remoteSignOut() {
  const token = sessionStore.getState().authToken;
  sessionActions.setAuth(null);
  // Some na hora com os dados privados; o estado de visitante chega em seguida.
  db.setState((s) => snapshotFor(s, null));
  restartSync();
  if (token) {
    fetch(`${apiBase()}/api/signout`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(
      () => undefined,
    );
  }
}

/** Reduz a foto no aparelho e envia. Devolve o caminho que o servidor guarda. */
export async function uploadPhoto(uri: string): Promise<string> {
  let base64: string | undefined;
  try {
    const original = await ImageManipulator.manipulate(uri).renderAsync();
    const longest = Math.max(original.width, original.height);
    const image =
      longest > MAX_PHOTO_SIDE
        ? await ImageManipulator.manipulate(original)
            .resize(original.width >= original.height ? { width: MAX_PHOTO_SIDE } : { height: MAX_PHOTO_SIDE })
            .renderAsync()
        : original;
    const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.82, base64: true });
    base64 = saved.base64?.replace(/^data:[^,]*,/, '');
  } catch {
    throw new ApiError('validation', 'Não foi possível ler essa foto. Tente outra.');
  }
  if (!base64) throw new ApiError('validation', 'Não foi possível ler essa foto. Tente outra.');

  const body = await apiFetch('/api/upload', { method: 'POST', body: JSON.stringify({ data: base64 }) });
  return body.url as string;
}
