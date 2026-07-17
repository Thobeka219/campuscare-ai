import type { Request, Response } from 'express';
import { z } from 'zod';
import { ok } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import {
  idParamSchema,
  requestStatusSchema,
  urgencySchema,
} from '../schemas/common';
import * as adminService from '../services/admin.service';

export const getDashboard = asyncHandler(
  async (_req: Request, res: Response) => {
    const dashboard = await adminService.getDashboard();
    ok(res, dashboard);
  },
);

const adminRequestsQuerySchema = z.object({
  status: requestStatusSchema.optional(),
  urgency: urgencySchema.optional(),
});

export const listRequests = asyncHandler(
  async (req: Request, res: Response) => {
    const filters = adminRequestsQuerySchema.parse(req.query);
    const requests = await adminService.listRequests(filters);
    ok(res, requests);
  },
);

export const markRequestReviewed = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    // requireAdmin guarantees req.user; the acting admin is audited.
    const request = await adminService.markRequestReviewed(id, req.user!.id);
    ok(res, request);
  },
);
