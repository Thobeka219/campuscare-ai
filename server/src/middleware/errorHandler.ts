import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';
import { fail } from '../utils/apiResponse';
import { isProduction } from '../config/env';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notFound(`Route ${req.method} ${req.path} not found`));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // Express identifies the error middleware by its arity — keep 4 params.
  _next: NextFunction,
): void {
  if (err instanceof ApiError) {
    fail(res, err.status, err.code, err.message, err.details);
    return;
  }

  if (err instanceof ZodError) {
    fail(res, 400, 'VALIDATION_ERROR', 'Validation failed', err.flatten());
    return;
  }

  // Unexpected error: log fully server-side, never leak internals in production.
  // eslint-disable-next-line no-console
  console.error(
    JSON.stringify({
      time: new Date().toISOString(),
      level: 'error',
      message: err instanceof Error ? err.message : String(err),
      stack: !isProduction && err instanceof Error ? err.stack : undefined,
    }),
  );

  fail(
    res,
    500,
    'INTERNAL_ERROR',
    isProduction
      ? 'An unexpected error occurred. Please try again later.'
      : err instanceof Error
        ? err.message
        : 'Unknown error',
  );
}
