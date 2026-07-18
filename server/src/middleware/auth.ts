import type { NextFunction, Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { Role } from '@prisma/client';
import { env, isProduction } from '../config/env';
import { ApiError } from '../utils/ApiError';

export const AUTH_COOKIE = 'campuscare_token';

/** Two hours — short-lived by design; users re-authenticate after expiry. */
const TOKEN_TTL_SECONDS = 2 * 60 * 60;

export interface AuthUser {
  id: string;
  role: Role;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function issueToken(user: { id: string; role: Role }): string {
  return jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: TOKEN_TTL_SECONDS,
  });
}

export function verifyToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (
      typeof decoded === 'object' &&
      decoded !== null &&
      typeof decoded.sub === 'string' &&
      (decoded.role === 'STUDENT' || decoded.role === 'ADMIN')
    ) {
      return { id: decoded.sub, role: decoded.role };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Cookie settings that work in both environments:
 * - Local dev: Vite (5173) and API (4000) share the localhost site, so
 *   SameSite=Lax works and Secure must be off (plain http).
 * - Production: Vercel and Render are different sites, so cross-site
 *   cookies require SameSite=None + Secure (https only).
 */
export function authCookieOptions() {
  return {
    httpOnly: true,
    sameSite: isProduction ? ('none' as const) : ('lax' as const),
    secure: isProduction,
    maxAge: TOKEN_TTL_SECONDS * 1000,
    path: '/',
  };
}

/**
 * Stateless authentication: identity and role come from the verified
 * JWT, with no database read per request. Trade-off (documented): a
 * role or account change takes effect at next login / token expiry
 * (max 2 h).
 */
export const requireAuth: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const token = (req.cookies as Record<string, string> | undefined)?.[
    AUTH_COOKIE
  ];
  const user = token ? verifyToken(token) : null;
  if (!user) {
    next(
      new ApiError(
        401,
        'Please sign in to continue',
        'UNAUTHENTICATED',
      ),
    );
    return;
  }
  req.user = user;
  next();
};

export const requireAdmin: RequestHandler = (req, res, next) => {
  requireAuth(req, res, (error?: unknown) => {
    if (error) {
      next(error);
      return;
    }
    if (req.user?.role !== 'ADMIN') {
      next(
        new ApiError(403, 'Administrator access required', 'FORBIDDEN'),
      );
      return;
    }
    next();
  });
};

/**
 * Student-only workflows (submitting concerns, personal history,
 * feedback). Administrators review cases — they do not create them.
 */
export const requireStudent: RequestHandler = (req, res, next) => {
  requireAuth(req, res, (error?: unknown) => {
    if (error) {
      next(error);
      return;
    }
    if (req.user?.role !== 'STUDENT') {
      next(
        new ApiError(
          403,
          'This action is available to student accounts only',
          'FORBIDDEN',
        ),
      );
      return;
    }
    next();
  });
};
