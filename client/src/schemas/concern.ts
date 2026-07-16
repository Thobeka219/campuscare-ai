import { z } from 'zod';
import type { Category } from '../types';
import { CAMPUSES } from '../lib/constants';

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

export const concernFormSchema = z.object({
  studentName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name')
    .max(100, 'Name must be 100 characters or fewer'),
  studentNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{7,10}$/, 'Student number must be 7–10 digits'),
  campus: z
    .string()
    .refine((v) => (CAMPUSES as readonly string[]).includes(v), {
      message: 'Please select your campus',
    }),
  programme: z
    .string()
    .trim()
    .min(2, 'Please enter your programme or qualification')
    .max(120, 'Programme must be 120 characters or fewer'),
  concernText: z
    .string()
    .trim()
    .min(20, 'Please describe your concern in at least 20 characters')
    .max(2000, 'Please keep your description under 2000 characters'),
  selectedCategory: z.union([categorySchema, z.literal('')]),
  studentUrgency: urgencySchema,
  preferredContact: contactMethodSchema,
  consent: z.boolean().refine((v) => v === true, {
    message: 'You must consent before we can process your request',
  }),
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
