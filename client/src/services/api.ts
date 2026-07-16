/**
 * Shared helpers for the mock API layer.
 *
 * Every service function simulates network latency and returns deep copies,
 * so components behave exactly as they will against the real backend.
 * When the Express API is ready, replace the bodies of the service functions
 * with fetch/axios calls — the signatures and types stay the same.
 */

const MIN_LATENCY_MS = 350;
const MAX_LATENCY_MS = 900;

export function delay(ms?: number): Promise<void> {
  const wait =
    ms ??
    MIN_LATENCY_MS + Math.random() * (MAX_LATENCY_MS - MIN_LATENCY_MS);
  return new Promise((resolve) => setTimeout(resolve, wait));
}

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

let counter = 1000;

export function uid(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}
