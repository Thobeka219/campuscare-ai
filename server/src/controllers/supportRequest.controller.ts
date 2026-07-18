import type { Request, Response } from 'express';
import { created, ok } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';
import { getEmergencyMessage } from '../config/emergency';
import {
  idParamSchema,
  paginationQuerySchema,
  userIdParamSchema,
} from '../schemas/common';
import * as requestService from '../services/supportRequest.service';

export const createSupportRequest = asyncHandler(
  async (req: Request, res: Response) => {
    // Identity comes from the authenticated session, never the body.
    const { request, safety } = await requestService.createSupportRequest(
      req.body,
      req.user!.id,
    );
    // Matched indicator IDs stay server-side (audit log); the client
    // receives only the flags it needs to render the right experience.
    created(res, {
      request,
      safety: {
        safetyFlag: safety.safetyFlag,
        suggestedUrgency: safety.suggestedUrgency,
        requiresEmergencyMessage: safety.requiresEmergencyMessage,
      },
      emergency: safety.requiresEmergencyMessage
        ? getEmergencyMessage()
        : null,
    });
  },
);

export const getSupportRequest = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    const request = await requestService.getSupportRequestById(id);
    // Owners and admins only. 404 (not 403) so request ids cannot be
    // probed for existence by other students.
    if (req.user!.role !== 'ADMIN' && request.userId !== req.user!.id) {
      throw ApiError.notFound('Support request not found');
    }
    ok(res, {
      request,
      emergency: request.emergencyFlagged ? getEmergencyMessage() : null,
    });
  },
);

export const listUserSupportRequests = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = userIdParamSchema.parse(req.params);
    // requireStudent guards this route; a student may only list their
    // own history (admins use /admin/requests).
    if (userId !== req.user!.id) {
      throw new ApiError(
        403,
        'You may only view your own support requests',
        'FORBIDDEN',
      );
    }
    const { page, pageSize } = paginationQuerySchema.parse(req.query);
    const result = await requestService.listSupportRequestsByUser(
      userId,
      page,
      pageSize,
    );
    ok(res, result);
  },
);

export const createFeedback = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    const feedback = await requestService.createFeedback(
      id,
      req.body,
      req.user!.id,
    );
    created(res, feedback);
  },
);
