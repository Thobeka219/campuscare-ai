import type { SupportService } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { ApiError } from '../utils/ApiError';
import { audit } from './audit.service';
import type {
  CreateServiceInput,
  ListServicesQuery,
  UpdateServiceInput,
} from '../schemas/supportService.schema';

export async function listServices(
  query: ListServicesQuery,
): Promise<SupportService[]> {
  return prisma.supportService.findMany({
    where: {
      ...(query.includeInactive ? {} : { isActive: true }),
      ...(query.category ? { category: query.category } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { description: { contains: query.search, mode: 'insensitive' } },
              { location: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  });
}

export async function getServiceById(id: string): Promise<SupportService> {
  const service = await prisma.supportService.findUnique({ where: { id } });
  if (!service) {
    throw ApiError.notFound('Support service not found');
  }
  return service;
}

export async function createService(
  input: CreateServiceInput,
): Promise<SupportService> {
  const service = await prisma.supportService.create({ data: input });
  await audit('SERVICE_CREATED', 'SupportService', service.id, {
    name: service.name,
    category: service.category,
  });
  return service;
}

export async function updateService(
  id: string,
  input: UpdateServiceInput,
): Promise<SupportService> {
  await getServiceById(id);
  const service = await prisma.supportService.update({
    where: { id },
    data: input,
  });
  await audit('SERVICE_UPDATED', 'SupportService', id, {
    fields: Object.keys(input),
  });
  return service;
}

/**
 * Soft delete: services referenced by past recommendations must remain,
 * so DELETE deactivates rather than removing the row.
 */
export async function deactivateService(id: string): Promise<SupportService> {
  await getServiceById(id);
  const service = await prisma.supportService.update({
    where: { id },
    data: { isActive: false },
  });
  await audit('SERVICE_DEACTIVATED', 'SupportService', id);
  return service;
}
