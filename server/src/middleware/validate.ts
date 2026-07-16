import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ApiError } from '../utils/ApiError';

/**
 * Validates and replaces req.body with the parsed (trimmed, typed) result.
 * Params and query strings are validated inside controllers with dedicated
 * schemas, since Express exposes them as readonly getters in newer versions.
 */
export function validateBody(schema: ZodTypeAny): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(
        ApiError.badRequest('Validation failed', result.error.flatten()),
      );
      return;
    }
    req.body = result.data;
    next();
  };
}
