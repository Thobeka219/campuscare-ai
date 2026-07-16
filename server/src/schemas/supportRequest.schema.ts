import { z } from 'zod';
import {
  categorySchema,
  contactMethodSchema,
  urgencySchema,
} from './common';

export const createSupportRequestSchema = z.object({
  studentName: z.string().trim().min(2).max(100),
  studentNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{7,10}$/, 'Student number must be 7–10 digits'),
  campus: z.string().trim().min(2).max(80),
  programme: z.string().trim().min(2).max(120),
  concernText: z
    .string()
    .trim()
    .min(20, 'Concern must be at least 20 characters')
    .max(2000, 'Concern must be at most 2000 characters'),
  selectedCategory: categorySchema.optional(),
  studentUrgency: urgencySchema,
  preferredContact: contactMethodSchema,
  consent: z.literal(true, {
    errorMap: () => ({ message: 'Consent is required' }),
  }),
});

export type CreateSupportRequestInput = z.infer<
  typeof createSupportRequestSchema
>;

export const createFeedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  wasHelpful: z.boolean(),
  comment: z.string().trim().max(500).optional(),
});

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
