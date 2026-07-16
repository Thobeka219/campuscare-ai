import type { Request, Response } from 'express';
import { created, ok } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import {
  idParamSchema,
  paginationQuerySchema,
  userIdParamSchema,
} from '../schemas/common';
import * as requestService from '../services/supportRequest.service';

export const createSupportRequest = asyncHandler(
  async (req: Request, res: Response) => {
    const request = await requestService.createSupportRequest(req.body);
    created(res, request);
  },
);

export const getSupportRequest = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    const request = await requestService.getSupportRequestById(id);
    ok(res, request);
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
