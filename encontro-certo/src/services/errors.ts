export type ApiErrorCode =
  | 'unauthenticated'
  | 'not_found'
  | 'forbidden'
  | 'requirements_missing'
  | 'validation'
  | 'conflict'
  | 'invalid_code'
  | 'code_expired'
  | 'rate_limited'
  | 'network'
  | 'internal';

/** Erro padronizado retornado pela API (mock ou real). */
export class ApiError extends Error {
  readonly code: ApiErrorCode;

  constructor(code: ApiErrorCode, message: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Algo deu errado. Tente novamente.';
}
