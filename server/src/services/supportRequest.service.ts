import type { Category, SupportService, Urgency } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { ApiError } from '../utils/ApiError';
import { audit } from './audit.service';
import {
  evaluateSafety,
  type SafetyAssessment,
} from '../safety/safety.service';
import {
  SAFETY_TO_SUPPORT_CATEGORY,
  buildReferral,
  classifyConcern,
  type ClassificationResult,
} from './classification.service';
import { getEmergencyMessage } from '../config/emergency';
import { env } from '../config/env';
import { isAiEnabled } from '../ai/openaiClient';
import {
  PROMPT_VERSIONS,
  applyEmergencyPriority,
  classifyWithAi,
  recommendWithAi,
} from '../ai/pipeline';
import type { AiClassification, AiReferral } from '../ai/schemas';
import type {
  CreateFeedbackInput,
  CreateSupportRequestInput,
} from '../schemas/supportRequest.schema';

const REQUEST_INCLUDE = {
  user: {
    // email/phone are follow-up contact details, visible only to the
    // request owner and administrators (ownership enforced upstream).
    select: {
      id: true,
      studentNumber: true,
      name: true,
      campus: true,
      programme: true,
      email: true,
      phone: true,
    },
  },
  recommendation: {
    include: {
      services: {
        orderBy: { rank: 'asc' as const },
        include: { service: true },
      },
    },
  },
  feedback: true,
} as const;

const DEFAULT_DISCLAIMER =
  'CampusCare AI provides routing guidance to registered university support services only. It does not provide medical or psychological diagnosis or treatment, and no outcome is guaranteed.';

const URGENCY_ORDER: Urgency[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

function maxUrgency(a: Urgency, b: Urgency): Urgency {
  return URGENCY_ORDER[
    Math.max(URGENCY_ORDER.indexOf(a), URGENCY_ORDER.indexOf(b))
  ];
}

/**
 * Merges the AI classification with the deterministic baseline. The AI
 * may refine categories and raise urgency, but never lower the
 * deterministic result (which already includes the student's own rating
 * and the safety layer's suggestion).
 */
function mergeClassification(
  deterministic: ClassificationResult,
  ai: AiClassification | null,
  safety: SafetyAssessment,
  selectedCategory?: Category,
): ClassificationResult {
  if (!ai) return deterministic;

  const categories = new Set<Category>([ai.category]);
  if (selectedCategory) categories.add(selectedCategory);
  for (const match of safety.matchedIndicators) {
    categories.add(SAFETY_TO_SUPPORT_CATEGORY[match.category]);
  }

  return {
    categories: [...categories].slice(0, 3),
    urgency: maxUrgency(deterministic.urgency, ai.urgency),
    emergencyFlagged: deterministic.emergencyFlagged,
  };
}

interface RecommendationCreateData {
  summary: string;
  nextSteps: string[];
  documentsNeeded: string[];
  appointmentGuidance: string | null;
  escalationMessage: string | null;
  disclaimer: string;
  source: string;
  aiModel: string | null;
  promptVersion: string | null;
  services: {
    create: { serviceId: string; reason: string; rank: number }[];
  };
}

function aiRecommendationData(
  ai: AiReferral,
  safety: SafetyAssessment,
): RecommendationCreateData {
  let referral = ai;
  let summaryLead = '';

  // Urgent safety output takes priority over ordinary routing.
  if (safety.requiresEmergencyMessage) {
    const emergency = getEmergencyMessage();
    const contact = emergency.contacts[0];
    referral = applyEmergencyPriority(
      ai,
      emergency.body,
      contact
        ? `Before anything else, reach a person who can help right now: ${contact.name} — ${contact.detail}.`
        : null,
    );
    summaryLead = `${emergency.body} `;
  }

  const serviceRows = [
    { serviceId: referral.primaryServiceId, reason: referral.reason, rank: 1 },
    ...referral.alternativeServiceIds.map((serviceId, index) => ({
      serviceId,
      reason: 'Alternative service that can also assist with this concern.',
      rank: index + 2,
    })),
  ];

  return {
    summary: `${summaryLead}${referral.reason}`,
    nextSteps: referral.immediateSteps,
    documentsNeeded: referral.documentsNeeded,
    appointmentGuidance: referral.appointmentGuidance,
    escalationMessage: referral.escalationMessage,
    disclaimer: referral.disclaimer || DEFAULT_DISCLAIMER,
    source: 'ai-v1',
    aiModel: env.OPENAI_MODEL,
    promptVersion: PROMPT_VERSIONS,
    services: { create: serviceRows },
  };
}

function deterministicRecommendationData(
  classification: ClassificationResult,
  input: CreateSupportRequestInput,
  retrieved: SupportService[],
  safety: SafetyAssessment,
): RecommendationCreateData {
  const referral = buildReferral(
    classification,
    input.preferredContact,
    retrieved,
  );
  return {
    summary: referral.summary,
    nextSteps: referral.nextSteps,
    documentsNeeded: [],
    appointmentGuidance: null,
    escalationMessage: safety.requiresEmergencyMessage
      ? getEmergencyMessage().body
      : null,
    disclaimer: DEFAULT_DISCLAIMER,
    source: 'deterministic-v1',
    aiModel: null,
    promptVersion: null,
    services: { create: referral.services },
  };
}

export interface CreateSupportRequestResult {
  request: Awaited<ReturnType<typeof getSupportRequestById>>;
  safety: SafetyAssessment;
}

export interface ContactResolution {
  /** Number to save on the profile (when provided or already on file). */
  phone: string | null;
  /** Stored on the request for in-person follow-up only. */
  availabilityNote: string | null;
}

/**
 * Pure contact-detail resolution (exported for tests).
 * - EMAIL: staff use the account email — nothing extra required.
 * - PHONE: a number is required; the one typed on the form wins,
 *   otherwise the profile number is reused.
 * - IN_PERSON: campus comes from the profile; the availability note is
 *   kept with the request.
 */
export function resolveContactDetails(
  preferredContact: CreateSupportRequestInput['preferredContact'],
  input: { phone?: string; availabilityNote?: string },
  profile: { phone: string | null },
): ContactResolution {
  if (preferredContact === 'PHONE') {
    const phone = input.phone ?? profile.phone;
    if (!phone) {
      throw ApiError.badRequest(
        'Please provide a phone number so staff can call you back',
        { fieldErrors: { phone: ['A phone number is required for phone contact'] } },
      );
    }
    return { phone, availabilityNote: null };
  }
  if (preferredContact === 'IN_PERSON') {
    return {
      phone: input.phone ?? null,
      availabilityNote: input.availabilityNote ?? null,
    };
  }
  // EMAIL — the authenticated account email is used; never re-collected.
  return { phone: input.phone ?? null, availabilityNote: null };
}

export async function createSupportRequest(
  input: CreateSupportRequestInput,
  /** Authenticated user id — never taken from the request body. */
  userId: string,
): Promise<CreateSupportRequestResult> {
  // 0. Load the authenticated student's profile: identity, campus and
  //    follow-up contact details all come from here, never the body.
  const profile = await prisma.user.findUnique({ where: { id: userId } });
  if (!profile) {
    throw ApiError.notFound('User account not found');
  }
  const contact = resolveContactDetails(
    input.preferredContact,
    { phone: input.phone, availabilityNote: input.availabilityNote },
    { phone: profile.phone },
  );

  // 1. Deterministic safety classification — always first, before any
  //    AI request, and nothing downstream may lower its result.
  const safety = evaluateSafety(input.concernText);

  // 2. Deterministic baseline classification (always computed — it is
  //    also the fallback when the AI is unavailable or invalid).
  const deterministic = classifyConcern(
    input.concernText,
    input.studentUrgency,
    safety,
    input.selectedCategory,
  );

  // 3. AI classification (Task 1) — optional refinement, never required.
  let aiClass: AiClassification | null = null;
  let aiFallbackReason: string | null = null;
  if (isAiEnabled()) {
    try {
      aiClass = await classifyWithAi({
        concernText: input.concernText,
        studentUrgency: input.studentUrgency,
        selectedCategory: input.selectedCategory,
        safetyFlagged: safety.safetyFlag,
      });
    } catch (error) {
      aiFallbackReason = error instanceof Error ? error.name : 'UnknownError';
    }
  } else {
    aiFallbackReason = 'AI_NOT_CONFIGURED';
  }

  const classification = mergeClassification(
    deterministic,
    aiClass,
    safety,
    input.selectedCategory,
  );

  // 4. Retrieve matching active services from the database — the only
  //    services a recommendation may ever reference.
  let retrieved = await prisma.supportService.findMany({
    where: { isActive: true, category: { in: classification.categories } },
    orderBy: { name: 'asc' },
  });
  if (retrieved.length === 0) {
    retrieved = await prisma.supportService.findMany({
      where: { isActive: true, category: 'OTHER' },
    });
  }
  if (retrieved.length === 0) {
    retrieved = await prisma.supportService.findMany({
      where: { isActive: true },
      take: 3,
    });
  }

  // 5. AI referral (Task 2), grounded strictly in `retrieved`. Invalid
  //    output throws inside recommendWithAi and is never persisted —
  //    the deterministic referral takes over instead.
  let aiReferral: AiReferral | null = null;
  if (aiClass) {
    try {
      aiReferral = await recommendWithAi({
        concernText: input.concernText,
        preferredContact: input.preferredContact,
        classificationSummary: aiClass.summary,
        safetyFlagged: safety.requiresEmergencyMessage,
        services: retrieved,
      });
    } catch (error) {
      aiFallbackReason = error instanceof Error ? error.name : 'UnknownError';
    }
  }

  const recommendationData = aiReferral
    ? aiRecommendationData(aiReferral, safety)
    : deterministicRecommendationData(classification, input, retrieved, safety);

  const status =
    safety.safetyFlag ||
    classification.emergencyFlagged ||
    classification.urgency === 'HIGH' ||
    classification.urgency === 'CRITICAL' ||
    (aiClass?.requiresHumanReview ?? false) ||
    (aiClass !== null && aiClass.confidence < 0.4)
      ? 'NEEDS_REVIEW'
      : 'COMPLETED';

  // 6. Persist request and recommendation atomically, linked to the
  //    authenticated user. A newly provided phone number is saved to
  //    the profile so it can be reused next time.
  const request = await prisma.$transaction(async (tx) => {
    if (contact.phone && contact.phone !== profile.phone) {
      await tx.user.update({
        where: { id: userId },
        data: { phone: contact.phone },
      });
    }
    return tx.supportRequest.create({
      data: {
        userId,
        concernText: input.concernText,
        selectedCategory: input.selectedCategory,
        studentUrgency: input.studentUrgency,
        preferredContact: input.preferredContact,
        availabilityNote: contact.availabilityNote,
        categories: classification.categories,
        urgency: classification.urgency,
        emergencyFlagged: classification.emergencyFlagged,
        status,
        recommendation: { create: recommendationData },
      },
      include: REQUEST_INCLUDE,
    });
  });

  // Audit stores indicator IDs and AI metadata only — never raw text,
  // never the API key.
  await audit('REQUEST_CREATED', 'SupportRequest', request.id, {
    categories: classification.categories,
    urgency: classification.urgency,
    emergencyFlagged: classification.emergencyFlagged,
    safetyIndicators: safety.matchedIndicators.map((m) => m.id),
    status,
    recommendationSource: recommendationData.source,
    aiModel: recommendationData.aiModel,
    promptVersion: recommendationData.promptVersion,
    aiConfidence: aiClass?.confidence ?? null,
    aiRequiresHumanReview: aiClass?.requiresHumanReview ?? null,
    aiFallbackReason,
  });

  return { request, safety };
}

export async function getSupportRequestById(id: string) {
  const request = await prisma.supportRequest.findUnique({
    where: { id },
    include: REQUEST_INCLUDE,
  });
  if (!request) {
    throw ApiError.notFound('Support request not found');
  }
  return request;
}

export async function listSupportRequestsByUser(
  userId: string,
  page: number,
  pageSize: number,
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  const [total, requests] = await prisma.$transaction([
    prisma.supportRequest.count({ where: { userId } }),
    prisma.supportRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: REQUEST_INCLUDE,
    }),
  ]);

  return {
    items: requests,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  };
}

export async function createFeedback(
  requestId: string,
  input: CreateFeedbackInput,
  /** Authenticated user — only the request owner may leave feedback. */
  requesterId: string,
) {
  const request = await prisma.supportRequest.findUnique({
    where: { id: requestId },
    include: { feedback: true },
  });
  // Unknown id and someone else's id look identical — no ID probing.
  if (!request || request.userId !== requesterId) {
    throw ApiError.notFound('Support request not found');
  }
  if (request.feedback) {
    throw ApiError.conflict(
      'Feedback has already been submitted for this request',
    );
  }

  const feedback = await prisma.feedback.create({
    data: {
      requestId,
      rating: input.rating,
      wasHelpful: input.wasHelpful,
      comment: input.comment,
    },
  });

  await audit('FEEDBACK_CREATED', 'Feedback', feedback.id, {
    requestId,
    rating: input.rating,
    wasHelpful: input.wasHelpful,
  });

  return feedback;
}
