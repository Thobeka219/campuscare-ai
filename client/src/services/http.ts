/**
 * Typed HTTP client for the CampusCare API.
 *
 * The backend base URL comes from VITE_API_BASE_URL (see .env.example).
 * Only public, non-secret configuration lives in the frontend — the
 * OpenAI key exists solely on the server.
 */

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000'
).replace(/\/+$/, '');

const DEFAULT_TIMEOUT_MS = 30_000;

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(message: string, status: number, code: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function isValidationError(error: unknown): error is ApiError {
  return error instanceof ApiError && error.code === 'VALIDATION_ERROR';
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Longer for the AI-backed submission endpoint. */
  timeoutMs?: number;
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: { code?: string; message?: string; details?: unknown };
}

/**
 * Registered by the auth provider; called when any non-auth request
 * comes back 401 so the UI can drop the expired session gracefully.
 */
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

export async function api<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  );

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      method: options.method ?? 'GET',
      headers:
        options.body !== undefined
          ? { 'Content-Type': 'application/json' }
          : undefined,
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
      // Send/receive the HTTP-only auth cookie. Tokens never touch
      // localStorage or sessionStorage.
      credentials: 'include',
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(
      controller.signal.aborted
        ? 'The server is taking too long to respond. Please try again in a moment.'
        : 'Cannot reach the CampusCare server. Please check your connection and try again.',
      0,
      'NETWORK_ERROR',
    );
  } finally {
    clearTimeout(timer);
  }

  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload || payload.success !== true) {
    // Expired/missing session on a protected endpoint: tell the auth
    // provider so the app can return to the login screen gracefully.
    if (response.status === 401 && !path.startsWith('/auth')) {
      onUnauthorized?.();
    }
    const error = payload?.error;
    throw new ApiError(
      error?.message ?? `The request failed (${response.status}).`,
      response.status,
      error?.code ?? 'REQUEST_FAILED',
      error?.details,
    );
  }

  return payload.data as T;
}
