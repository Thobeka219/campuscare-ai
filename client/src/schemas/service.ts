import { z } from 'zod';
import type { ServiceInput } from '../types';
import { categorySchema } from './concern';

export const serviceFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Service name must be at least 3 characters')
    .max(120, 'Service name must be 120 characters or fewer'),
  category: categorySchema,
  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters')
    .max(600, 'Description must be 600 characters or fewer'),
  contactEmail: z.string().trim().email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number')
    .max(20, 'Phone number must be 20 characters or fewer'),
  location: z
    .string()
    .trim()
    .min(3, 'Please enter a location')
    .max(160, 'Location must be 160 characters or fewer'),
  url: z.union([
    z.string().trim().url('Please enter a valid URL'),
    z.literal(''),
  ]),
  hours: z
    .string()
    .trim()
    .min(3, 'Please enter operating hours')
    .max(120, 'Hours must be 120 characters or fewer'),
  isActive: z.boolean(),
});

/** Shape of the admin form as it is filled in. */
export type ServiceFormValues = z.infer<typeof serviceFormSchema>;

export function toServiceInput(values: ServiceFormValues): ServiceInput {
  return {
    ...values,
    url: values.url || undefined,
  };
}
