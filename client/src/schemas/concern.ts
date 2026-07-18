import { z } from 'zod';
import type { Category } from '../types';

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

export const contactMethodSchema = z.enum(['EMAIL', 'PHONE', 'IN_PERSON']);

/**
 * Identity (name, student number, campus, programme) is no longer part
 * of this form — it comes from the authenticated account profile.
 */
export const concernFormSchema = z.object({
  concernText: z
    .string()
    .trim()
    .min(20, 'Please describe your concern in at least 20 characters')
    .max(2000, 'Please keep your description under 2000 characters'),
  selectedCategory: z.union([categorySchema, z.literal('')]),
  studentUrgency: urgencySchema,
  preferredContact: contactMethodSchema,
  /** Required only when preferredContact is PHONE (see superRefine). */
  phone: z.string().trim().max(20).optional(),
  /** Optional availability hint, used for in-person follow-up. */
  availabilityNote: z.string().trim().max(200).optional(),
  consent: z.boolean().refine((v) => v === true, {
    message: 'You must consent before we can process your request',
  }),
}).superRefine((values, ctx) => {
  if (values.preferredContact !== 'PHONE') return;
  const cleaned = (values.phone ?? '').replace(/[\s()-]/g, '');
  if (cleaned === '') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['phone'],
      message: 'Please provide a phone number so staff can call you back',
    });
  } else if (!/^(\+27\d{9}|0\d{9})$/.test(cleaned)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['phone'],
      message:
        'Please enter a valid South African phone number (e.g. 082 123 4567)',
    });
  }
});

/** Shape of the form as the student fills it in. */
export type ConcernFormValues = z.infer<typeof concernFormSchema>;

/** Shape sent to the API: empty optional category is normalised away. */
export type ConcernFormData = Omit<
  ConcernFormValues,
  'selectedCategory' | 'consent'
> & {
  selectedCategory?: Category;
  consent: true;
};

export function toConcernPayload(values: ConcernFormValues): ConcernFormData {
  return {
    ...values,
    selectedCategory: values.selectedCategory || undefined,
    // Contact extras travel only when relevant to the chosen method.
    phone:
      values.preferredContact === 'PHONE' && values.phone?.trim()
        ? values.phone.trim()
        : undefined,
    availabilityNote:
      values.preferredContact === 'IN_PERSON' && values.availabilityNote?.trim()
        ? values.availabilityNote.trim()
        : undefined,
    consent: true,
  };
}

export const feedbackSchema = z.object({
  rating: z.number().int().min(1, 'Please choose a rating').max(5),
  wasHelpful: z.boolean(),
  comment: z
    .string()
    .trim()
    .max(500, 'Comment must be 500 characters or fewer')
    .optional(),
});

export type FeedbackFormValues = z.infer<typeof feedbackSchema>;
