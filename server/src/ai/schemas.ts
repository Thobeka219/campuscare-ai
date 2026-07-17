import { z } from 'zod';
import { categorySchema, urgencySchema } from '../schemas/common';

/** Task 1 — classification output. */
export const aiClassificationSchema = z.object({
  category: categorySchema,
  urgency: urgencySchema,
  summary: z.string().trim().min(1).max(500),
  supportNeeds: z.array(z.string().trim().min(1).max(120)).min(1).max(5),
  confidence: z.number().min(0).max(1),
  requiresHumanReview: z.boolean(),
});

export type AiClassification = z.infer<typeof aiClassificationSchema>;

const baseReferralSchema = z.object({
  primaryServiceId: z.string().min(1),
  reason: z.string().trim().min(1).max(800),
  immediateSteps: z.array(z.string().trim().min(1).max(300)).min(1).max(6),
  documentsNeeded: z
    .array(z.string().trim().min(1).max(120))
    .max(6)
    .default([]),
  // Core rule: at most two alternative services.
  alternativeServiceIds: z.array(z.string().min(1)).max(2).default([]),
  appointmentGuidance: z.string().trim().min(1).max(500),
  escalationMessage: z.string().trim().max(500).nullable().default(null),
  disclaimer: z.string().trim().min(1).max(400),
});

export type AiReferral = z.infer<typeof baseReferralSchema>;

/**
 * Task 2 — referral output, grounded against the retrieved service IDs.
 * The primary service MUST be one of the retrieved IDs (hard failure —
 * the model may not invent services). Alternative IDs are filtered to
 * the retrieved set, deduplicated, and never include the primary.
 */
export function aiReferralSchemaFor(retrievedServiceIds: string[]) {
  const ids = new Set(retrievedServiceIds);
  return baseReferralSchema
    .superRefine((value, ctx) => {
      if (!ids.has(value.primaryServiceId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['primaryServiceId'],
          message: `primaryServiceId must be one of the provided service ids: ${retrievedServiceIds.join(', ')}`,
        });
      }
    })
    .transform((value) => ({
      ...value,
      alternativeServiceIds: [...new Set(value.alternativeServiceIds)].filter(
        (id) => ids.has(id) && id !== value.primaryServiceId,
      ),
    }));
}
