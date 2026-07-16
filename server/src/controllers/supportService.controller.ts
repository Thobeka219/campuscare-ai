import type { Request, Response } from 'express';
import { ok, created } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { idParamSchema } from '../schemas/common';
import { listServicesQuerySchema } from '../schemas/supportService.schema';
import * as serviceService from '../services/supportService.service';

export const listServices = asyncHandler(async (req: Request, res: Response) => {
  const query = listServicesQuerySchema.parse(req.query);
  const services = await serviceService.listServices(query);
  ok(res, services);
});

export const getService = asyncHandler(async (req: Request, res: Response) => {
  const { id } = idParamSchema.parse(req.params);
  const service = await serviceService.getServiceById(id);
  ok(res, service);
});

export const createService = asyncHandler(async (req: Request, res: Response) => {
  const service = await serviceService.createService(req.body);
  created(res, service);
});

export const updateService = asyncHandler(async (req: Request, res: Response) => {
  const { id } = idParamSchema.parse(req.params);
  const service = await serviceService.updateService(id, req.body);
  ok(res, service);
});

export const deactivateService = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    const service = await serviceService.deactivateService(id);
    ok(res, service);
  },
);
