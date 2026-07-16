import { z } from 'zod';

export const categorySchema = z.enum([
  'ACADEMIC',
  'FINANCIAL',
  'MENTAL_WELLNESS',
  'DISABILITY',
  'ACCOMMODATION',
  'FOOD_INSECURITY',
  'CAREER_WIL',
  'REGISTRATION',
  'TECH_LMS',
  'SAFETY_HARASSMENT',
  'OTHER',
]);

export const urgencySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);

export const requestStatusSchema = z.enum([
  'COMPLETED',
  'NEEDS_REVIEW',
  'REVIEWED',
]);

export const contactMethodSchema = z.enum(['EMAIL', 'PHONE', 'IN_PERSON']);

export const idParamSchema = z.object({
  id: z.string().min(1).max(64),
});

export const userIdParamSchema = z.object({
  userId: z.string().min(1).max(64),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});
