/// <reference types="node" />
/**
 * Servidor do piloto conectado. Um único processo Node que:
 * - serve a versão web do app (saída de `expo export`, em dist/);
 * - recebe as ações do app em `POST /api/rpc/<operação>` e executa as mesmas
 *   regras do backend do app (src/services/mock-server), agora com os dados de
 *   todo mundo num lugar só;
 * - entrega a cada pessoa só o que ela pode ver (`snapshotFor`) e avisa as
 *   mudanças quase na hora (`GET /api/sync`, long-polling);
 * - guarda fotos enviadas (`POST /api/upload`) e o banco em DATA_DIR
 *   (no Railway, um volume, para os dados sobreviverem aos deploys).
 *
 * Gerado para o piloto: sem SMS de verdade (o código aparece na tela) e com o
 * banco num arquivo JSON. Para crescer, trocar por Postgres + provedor de SMS.
 */
import { randomBytes } from 'node:crypto';
import { createReadStream, mkdirSync } from 'node:fs';
import { readFile, rename, stat, writeFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

import { ApiError, type ApiErrorCode } from '@/services/errors';
import { serverBus, type ServerEvent } from '@/services/mock-server/bus';
import { createEmptyState, db, withCurrentCatalog, type DbState } from '@/services/mock-server/db';
import { AUTH_OPERATIONS, isRpcName, runRpc, type RpcName } from '@/services/mock-server/rpc';
import { eventAudience, snapshotFor } from '@/services/mock-server/snapshot';

// ------------------------------------------------------------ configuração

const webRoot = resolve(process.env.WEB_DIST_DIR ?? 'dist');
const dataDir = resolve(process.env.DATA_DIR ?? process.env.RAILWAY_VOLUME_MOUNT_PATH ?? 'data');
const uploadsDir = join(dataDir, 'uploads');
const dbFile = join(dataDir, 'db.json');
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

const LONG_POLL_MS = 25_000;
const MAX_RPC_BODY = 64 * 1024;
const MAX_UPLOAD_BODY = 10 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;
const MAX_UPLOADS_PER_USER = 80;
const EVENT_LOG_SIZE = 1000;
const UPLOAD_PATH = /^\/uploads\/[A-Za-z0-9_-]{8,64}\.(jpg|png|webp)$/;

// ------------------------------------------------------------ persistência

interface Session {
  userId: string;
  createdAt: string;
}

interface PersistedFile {
  version: 1;
  db: DbState;
  sessions: Record<string, Session>;
}

let sessions: Record<string, Session> = {};

async function loadData(): Promise<void> {
  mkdirSync(uploadsDir, { recursive: true });
  try {
    const parsed = JSON.parse(await readFile(dbFile, 'utf8')) as PersistedFile;
    db.setState(withCurrentCatalog(parsed.db));
    sessions = parsed.sessions ?? {};
    console.log(`[dados] carregados de ${dbFile}: ${Object.keys(parsed.db.users).length} perfis`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    db.setState(createEmptyState());
    console.log(`[dados] banco novo em ${dbFile}`);
    await saveNow();
  }
}

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let saving: Promise<void> = Promise.resolve();

async function saveNow(): Promise<void> {
  const file: PersistedFile = { version: 1, db: db.getState(), sessions };
  const tmp = `${dbFile}.tmp`;
  await writeFile(tmp, JSON.stringify(file));
  await rename(tmp, dbFile);
}

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = undefined;
    saving = saving.then(saveNow).catch((error) => console.error('[dados] falha ao salvar', error));
  }, 200);
}

async function flushSave() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = undefined;
    saving = saving.then(saveNow);
  }
  await saving;
}

// ------------------------------------------------------------ mudanças e avisos

/** Identifica este processo: se o servidor reinicia, o app sabe que os contadores recomeçaram. */
const bootId = randomBytes(6).toString('hex');
let version = 1;
let seq = 0;
const eventLog: { seq: number; event: ServerEvent; audience: string[] }[] = [];
const waiters = new Set<() => void>();
let wakeTimer: ReturnType<typeof setTimeout> | undefined;

/** Acorda quem está esperando no /api/sync (agrupa mudanças próximas). */
function wakeSoon() {
  if (wakeTimer) return;
  wakeTimer = setTimeout(() => {
    wakeTimer = undefined;
    const pending = [...waiters];
    waiters.clear();
    pending.forEach((wake) => wake());
  }, 30);
}

db.subscribe(() => {
  version += 1;
  scheduleSave();
  wakeSoon();
});

serverBus.subscribe((event) => {
  seq += 1;
  eventLog.push({ seq, event, audience: eventAudience(event) });
  if (eventLog.length > EVENT_LOG_SIZE) eventLog.shift();
  wakeSoon();
});

function syncPayload(userId: string | null, sinceSeq: number) {
  const events =
    userId && sinceSeq >= 0 && sinceSeq <= seq
      ? eventLog.filter((e) => e.seq > sinceSeq && e.audience.includes(userId)).map((e) => e.event)
      : [];
  return { boot: bootId, version, seq, state: snapshotFor(db.getState(), userId), events };
}

// ------------------------------------------------------------ sessão

function newToken(): string {
  return randomBytes(32).toString('base64url');
}

function createSession(userId: string): string {
  const token = newToken();
  sessions[token] = { userId, createdAt: new Date().toISOString() };
  scheduleSave();
  return token;
}

function bearer(req: IncomingMessage): string | null {
  const header = req.headers.authorization;
  return header?.startsWith('Bearer ') ? header.slice(7).trim() || null : null;
}

/** Usuário do token. Lança `unauthenticated` se o token não vale mais. */
function authenticate(req: IncomingMessage): string | null {
  const token = bearer(req);
  if (!token) return null;
  const session = Object.prototype.hasOwnProperty.call(sessions, token) ? sessions[token] : undefined;
  if (!session || !db.getState().users[session.userId]) {
    throw new ApiError('unauthenticated', 'Sua sessão expirou. Entre de novo.');
  }
  return session.userId;
}

// ------------------------------------------------------------ http

const STATUS_BY_CODE: Record<ApiErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  requirements_missing: 403,
  not_found: 404,
  conflict: 409,
  validation: 400,
  invalid_code: 400,
  code_expired: 400,
  rate_limited: 429,
  network: 503,
  internal: 500,
};

const API_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Access-Control-Allow-Origin': '*',
};

function sendJson(res: ServerResponse, status: number, body: unknown) {
  if (res.writableEnded) return;
  res.writeHead(status, API_HEADERS).end(JSON.stringify(body));
}

function sendError(res: ServerResponse, error: unknown) {
  if (error instanceof ApiError) {
    sendJson(res, STATUS_BY_CODE[error.code] ?? 400, { ok: false, error: { code: error.code, message: error.message } });
    return;
  }
  console.error('[api] erro inesperado', error);
  sendJson(res, 500, { ok: false, error: { code: 'internal', message: 'Algo deu errado no servidor. Tente de novo.' } });
}

async function readJson(req: IncomingMessage, limit: number): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > limit) throw new ApiError('validation', 'Envio grande demais.');
    chunks.push(chunk as Buffer);
  }
  if (size === 0) return {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ApiError('validation', 'Requisição inválida.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ApiError('validation', 'Requisição inválida.');
  }
  return parsed as Record<string, unknown>;
}

/** Regras extras do servidor público: fotos só podem ser as enviadas para cá. */
function checkRemoteArgs(op: RpcName, args: Record<string, unknown>) {
  if (op === 'updatePhotos') {
    const photos = args.photos;
    if (!Array.isArray(photos) || photos.some((p) => typeof p !== 'string' || !UPLOAD_PATH.test(p))) {
      throw new ApiError('validation', 'Envie as fotos pelo app.');
    }
  }
}

async function handleRpc(req: IncomingMessage, res: ServerResponse, op: string) {
  if (!isRpcName(op)) {
    sendJson(res, 404, { ok: false, error: { code: 'not_found', message: 'Operação desconhecida.' } });
    return;
  }
  const actorId = authenticate(req);
  const args = await readJson(req, MAX_RPC_BODY);
  checkRemoteArgs(op, args);

  const data = runRpc(op, actorId, args as never);
  let token: string | undefined;
  let viewerId = actorId;
  if (AUTH_OPERATIONS.includes(op)) {
    viewerId = (data as { id: string }).id;
    token = createSession(viewerId);
  }
  sendJson(res, 200, { ok: true, data, token, sync: { boot: bootId, version, state: snapshotFor(db.getState(), viewerId) } });
}

function handleSync(req: IncomingMessage, res: ServerResponse, url: URL) {
  const userId = authenticate(req);
  const since = Number(url.searchParams.get('since') ?? -1);
  const sinceSeq = Number(url.searchParams.get('seq') ?? -1);
  const wait = url.searchParams.get('wait') === '1';

  const respond = () => sendJson(res, 200, { ok: true, ...syncPayload(userId, sinceSeq) });
  const hasNewEvents = () => userId !== null && eventLog.some((e) => e.seq > sinceSeq && e.audience.includes(userId));
  if (!wait || since !== version || (sinceSeq >= 0 && sinceSeq < seq && hasNewEvents())) {
    respond();
    return;
  }

  const timer = setTimeout(() => {
    waiters.delete(wake);
    respond();
  }, LONG_POLL_MS);
  const wake = () => {
    clearTimeout(timer);
    respond();
  };
  waiters.add(wake);
  req.on('close', () => {
    clearTimeout(timer);
    waiters.delete(wake);
  });
}

const uploadsByUser = new Map<string, number>();

function imageExtension(bytes: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'png';
  }
  if (bytes.length > 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
    return 'webp';
  }
  return null;
}

async function handleUpload(req: IncomingMessage, res: ServerResponse) {
  const userId = authenticate(req);
  if (!userId) throw new ApiError('unauthenticated', 'Faça login para enviar fotos.');
  const count = uploadsByUser.get(userId) ?? 0;
  if (count >= MAX_UPLOADS_PER_USER) throw new ApiError('rate_limited', 'Limite de envios atingido. Tente mais tarde.');

  const body = await readJson(req, MAX_UPLOAD_BODY);
  if (typeof body.data !== 'string') throw new ApiError('validation', 'Foto inválida.');
  const bytes = Buffer.from(body.data, 'base64');
  if (bytes.length === 0 || bytes.length > MAX_UPLOAD_BYTES) throw new ApiError('validation', 'Foto grande demais.');
  const ext = imageExtension(bytes);
  if (!ext) throw new ApiError('validation', 'Formato de foto não suportado. Use JPG, PNG ou WEBP.');

  const name = `${randomBytes(12).toString('base64url')}.${ext}`;
  await writeFile(join(uploadsDir, name), bytes);
  uploadsByUser.set(userId, count + 1);
  sendJson(res, 200, { ok: true, url: `/uploads/${name}` });
}

function handleSignOut(req: IncomingMessage, res: ServerResponse) {
  const token = bearer(req);
  if (token && Object.prototype.hasOwnProperty.call(sessions, token)) {
    delete sessions[token];
    scheduleSave();
  }
  sendJson(res, 200, { ok: true });
}

// ------------------------------------------------------------ arquivos estáticos

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

async function findFile(root: string, pathname: string): Promise<string | null> {
  const candidate = normalize(join(root, pathname));
  if (candidate !== root && !candidate.startsWith(root + sep)) return null;
  try {
    const info = await stat(candidate);
    if (info.isFile()) return candidate;
  } catch {
    // não existe
  }
  return null;
}

async function serveStatic(req: IncomingMessage, res: ServerResponse, pathname: string) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let file: string | null;
  let cache: string;
  if (pathname.startsWith('/uploads/')) {
    file = UPLOAD_PATH.test(pathname) ? await findFile(uploadsDir, pathname.slice('/uploads'.length)) : null;
    if (!file) {
      res.writeHead(404).end();
      return;
    }
    cache = 'public, max-age=31536000, immutable';
  } else {
    const found = await findFile(webRoot, pathname);
    const hashed = found !== null && (pathname.startsWith('/_expo/static/') || pathname.startsWith('/assets/'));
    file = found ?? join(webRoot, 'index.html');
    cache = hashed ? 'public, max-age=31536000, immutable' : 'no-cache';
  }

  res.writeHead(200, {
    'Content-Type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'Cache-Control': cache,
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(file)
    .on('error', () => res.destroy())
    .pipe(res);
}

// ------------------------------------------------------------ roteamento

const server = createServer(async (req, res) => {
  let url: URL;
  try {
    url = new URL(req.url ?? '/', 'http://localhost');
    decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  const { pathname } = url;

  if (!pathname.startsWith('/api/')) {
    await serveStatic(req, res, decodeURIComponent(pathname));
    return;
  }

  if (req.method === 'OPTIONS') {
    res
      .writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Max-Age': '86400',
      })
      .end();
    return;
  }

  try {
    if (req.method === 'POST' && pathname.startsWith('/api/rpc/')) {
      await handleRpc(req, res, pathname.slice('/api/rpc/'.length));
    } else if (req.method === 'GET' && pathname === '/api/sync') {
      handleSync(req, res, url);
    } else if (req.method === 'POST' && pathname === '/api/upload') {
      await handleUpload(req, res);
    } else if (req.method === 'POST' && pathname === '/api/signout') {
      handleSignOut(req, res);
    } else if (req.method === 'GET' && pathname === '/api/health') {
      sendJson(res, 200, { ok: true, version, users: Object.keys(db.getState().users).length });
    } else {
      sendJson(res, 404, { ok: false, error: { code: 'not_found', message: 'Rota não encontrada.' } });
    }
  } catch (error) {
    sendError(res, error);
  }
});

// Conexões de long-polling duram até 25 s; deixa folga.
server.requestTimeout = 60_000;
server.headersTimeout = 65_000;
server.keepAliveTimeout = 30_000;

async function shutdown(signal: string) {
  console.log(`[servidor] ${signal}: salvando e encerrando`);
  try {
    await flushSave();
  } finally {
    process.exit(0);
  }
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

loadData()
  .then(() => {
    server.listen(port, host, () => {
      console.log(`Encontro Certo em http://${host}:${port} · web: ${webRoot} · dados: ${dataDir}`);
    });
  })
  .catch((error) => {
    console.error('[dados] não foi possível carregar o banco', error);
    process.exit(1);
  });
