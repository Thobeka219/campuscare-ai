import type { Request, Response } from 'express';
import { created, ok } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';
import {
  AUTH_COOKIE,
  authCookieOptions,
  issueToken,
} from '../middleware/auth';
import * as authService from '../services/auth.service';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.registerStudent(req.body);
  res.cookie(AUTH_COOKIE, issueToken(user), authCookieOptions());
  created(res, { user });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.verifyLogin(req.body);
  res.cookie(AUTH_COOKIE, issueToken(user), authCookieOptions());
  ok(res, { user });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  const { maxAge: _ignored, ...options } = authCookieOptions();
  res.clearCookie(AUTH_COOKIE, options);
  ok(res, { loggedOut: true });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  // requireAuth guarantees req.user; fetch fresh profile fields.
  const user = await authService.getUserById(req.user!.id);
  if (!user) {
    throw new ApiError(401, 'Please sign in to continue', 'UNAUTHENTICATED');
  }
  ok(res, { user });
});
