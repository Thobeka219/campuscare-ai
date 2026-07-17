import { z } from 'zod';
import { categorySchema } from './common';

export const createServiceSchema = z.object({
  name: z.string().trim().min(3).max(120),
  category: categorySchema,
  description: z.string().trim().min(20).max(600),
  contactEmail: z.string().trim().email(),
  phone: z.string().trim().min(7).max(20),
  location: z.string().trim().min(3).max(160),
  url: z.string().trim().url().optional(),
  hours: z.string().trim().min(3).max(120),
  isActive: z.boolean().default(true),
});

export const updateServiceSchema = createServiceSchema
  .extend({
    // Updates may clear the URL by sending null.
    url: z.string().trim().url().nullable(),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided',
  });

export const listServicesQuerySchema = z.object({
  category: categorySchema.optional(),
  search: z.string().trim().max(120).optional(),
  includeInactive: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
});

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
export type ListServicesQuery = z.infer<typeof listServicesQuerySchema>;
