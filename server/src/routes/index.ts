import { Router } from 'express';
import { getHealth } from '../controllers/health.controller';
import * as serviceController from '../controllers/supportService.controller';
import * as requestController from '../controllers/supportRequest.controller';
import * as adminController from '../controllers/admin.controller';
import { validateBody } from '../middleware/validate';
import { submitLimiter } from '../middleware/rateLimiters';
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

// Support services (CRUD; DELETE is a soft delete)
apiRouter.get('/services', serviceController.listServices);
apiRouter.get('/services/:id', serviceController.getService);
apiRouter.post(
  '/services',
  validateBody(createServiceSchema),
  serviceController.createService,
);
apiRouter.put(
  '/services/:id',
  validateBody(updateServiceSchema),
  serviceController.updateService,
);
apiRouter.delete('/services/:id', serviceController.deactivateService);

// Support requests
apiRouter.post(
  '/support-requests',
  submitLimiter,
  validateBody(createSupportRequestSchema),
  requestController.createSupportRequest,
);
apiRouter.get('/support-requests/:id', requestController.getSupportRequest);
apiRouter.post(
  '/support-requests/:id/feedback',
  validateBody(createFeedbackSchema),
  requestController.createFeedback,
);

// Users
apiRouter.get(
  '/users/:userId/support-requests',
  requestController.listUserSupportRequests,
);

// Admin
apiRouter.get('/admin/dashboard', adminController.getDashboard);
apiRouter.get('/admin/requests', adminController.listRequests);
apiRouter.patch('/admin/requests/:id/review', adminController.markRequestReviewed);
