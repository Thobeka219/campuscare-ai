import { z } from 'zod';
import {
  categorySchema,
  contactMethodSchema,
  urgencySchema,
} from './common';

/**
 * Identity fields are NOT accepted here — the student's name, number,
 * campus and programme come from the authenticated user's profile.
 */
export const createSupportRequestSchema = z.object({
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
