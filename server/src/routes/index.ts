import { Router } from 'express';
import { getHealth } from '../controllers/health.controller';
import * as serviceController from '../controllers/supportService.controller';
import * as requestController from '../controllers/supportRequest.controller';
import * as adminController from '../controllers/admin.controller';
import { validateBody } from '../middleware/validate';
import { submitLimiter } from '../middleware/rateLimiters';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { authRouter } from './auth.routes';
import {
  createServiceSchema,
  updateServiceSchema,
} from '../schemas/supportService.schema';
import {
  createFeedbackSchema,
  createSupportRequestSchema,
} from '../schemas/supportRequest.schema';

export const apiRouter = Router();

// Health
apiRouter.get('/health', getHealth);

// Authentication
apiRouter.use('/auth', authRouter);

// Support services: directory is public, management is admin-only.
apiRouter.get('/services', serviceController.listServices);
apiRouter.get('/services/:id', serviceController.getService);
apiRouter.post(
  '/services',
  requireAdmin,
  validateBody(createServiceSchema),
  serviceController.createService,
);
apiRouter.put(
  '/services/:id',
  requireAdmin,
  validateBody(updateServiceSchema),
  serviceController.updateService,
);
apiRouter.delete('/services/:id', requireAdmin, serviceController.deactivateService);

// Support requests: identity comes from the session, never the body.
apiRouter.post(
  '/support-requests',
  requireAuth,
  submitLimiter,
  validateBody(createSupportRequestSchema),
  requestController.createSupportRequest,
);
apiRouter.get(
  '/support-requests/:id',
  requireAuth,
  requestController.getSupportRequest,
);
apiRouter.post(
  '/support-requests/:id/feedback',
  requireAuth,
  validateBody(createFeedbackSchema),
  requestController.createFeedback,
);

// History: a student may only list their own requests.
apiRouter.get(
  '/users/:userId/support-requests',
  requireAuth,
  requestController.listUserSupportRequests,
);

// Admin
apiRouter.get('/admin/dashboard', requireAdmin, adminController.getDashboard);
apiRouter.get('/admin/requests', requireAdmin, adminController.listRequests);
apiRouter.patch(
  '/admin/requests/:id/review',
  requireAdmin,
  adminController.markRequestReviewed,
);
