import { z } from 'zod';
import {
  categorySchema,
  contactMethodSchema,
  urgencySchema,
} from './common';

/**
 * Reasonable South African phone validation: accepts spaces, hyphens
 * and brackets; normalises to digits (with optional +27 prefix).
 */
export const phoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s()-]/g, ''))
  .refine((value) => /^(\+27\d{9}|0\d{9})$/.test(value), {
    message:
      'Please enter a valid South African phone number (e.g. 082 123 4567)',
  });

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
  /** Required when preferredContact is PHONE and no number is on file;
   *  enforced in the service, which can see the user's profile. */
  phone: phoneSchema.optional(),
  /** Optional availability hint for in-person follow-up. */
  availabilityNote: z.string().trim().max(200).optional(),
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
