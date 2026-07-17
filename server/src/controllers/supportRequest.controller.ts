import type { Request, Response } from 'express';
import { created, ok } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { getEmergencyMessage } from '../config/emergency';
import {
  idParamSchema,
  paginationQuerySchema,
  userIdParamSchema,
} from '../schemas/common';
import * as requestService from '../services/supportRequest.service';

export const createSupportRequest = asyncHandler(
  async (req: Request, res: Response) => {
    const { request, safety } = await requestService.createSupportRequest(
      req.body,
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
    ok(res, {
      request,
      emergency: request.emergencyFlagged ? getEmergencyMessage() : null,
    });
  },
);

export const listUserSupportRequests = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = userIdParamSchema.parse(req.params);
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
    const feedback = await requestService.createFeedback(id, req.body);
    created(res, feedback);
  },
);
