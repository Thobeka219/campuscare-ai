import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { validateBody } from '../middleware/validate';
import { authLimiter } from '../middleware/rateLimiters';
import { requireAuth } from '../middleware/auth';
import { loginSchema, registerSchema } from '../schemas/auth.schema';

export const authRouter = Router();

// STUDENT registration only — there is no public admin registration.
authRouter.post(
  '/register',
  authLimiter,
  validateBody(registerSchema),
  authController.register,
);
authRouter.post(
  '/login',
  authLimiter,
  validateBody(loginSchema),
  authController.login,
);
authRouter.post('/logout', authController.logout);
authRouter.get('/me', requireAuth, authController.me);
