import type { Request, Response } from 'express';
import { ok } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import * as adminService from '../services/admin.service';

export const getDashboard = asyncHandler(
  async (_req: Request, res: Response) => {
    const dashboard = await adminService.getDashboard();
    ok(res, dashboard);
  },
);
