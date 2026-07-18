import { z } from 'zod';
import { phoneSchema } from './supportRequest.schema';

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

/** Registration creates STUDENT accounts only — role is never accepted. */
export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(254),
  studentNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{7,10}$/, 'Student number must be 7–10 digits'),
  campus: z.string().trim().min(2).max(80),
  programme: z.string().trim().min(2).max(120),
  /** Optional follow-up number, reusable for phone-contact requests. */
  phone: phoneSchema.optional(),
  password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(72),
});

export type LoginInput = z.infer<typeof loginSchema>;
