import { prisma } from '../lib/prisma';
import { ApiError } from '../utils/ApiError';
import { audit } from './audit.service';
import {
  buildReferral,
  classifyConcern,
} from './classification.service';
import type {
  CreateFeedbackInput,
  CreateSupportRequestInput,
} from '../schemas/supportRequest.schema';

const REQUEST_INCLUDE = {
  user: {
    select: { id: true, studentNumber: true, name: true, campus: true, programme: true },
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

export async function createSupportRequest(input: CreateSupportRequestInput) {
  // 1. Deterministic emergency check + classification (AI seam lives here).
  const classification = classifyConcern(
    input.concernText,
    input.studentUrgency,
    input.selectedCategory,
  );

  // 2. Retrieve matching active services from the database — the only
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

  // 3. Build the referral strictly from retrieved services.
  const referral = buildReferral(
    classification,
    input.preferredContact,
    retrieved,
  );

  const status =
    classification.emergencyFlagged ||
    classification.urgency === 'HIGH' ||
    classification.urgency === 'CRITICAL'
      ? 'NEEDS_REVIEW'
      : 'COMPLETED';

  // 4. Persist user, request and recommendation atomically.
  const request = await prisma.$transaction(async (tx) => {
    const user = await tx.user.upsert({
      where: { studentNumber: input.studentNumber },
      create: {
        studentNumber: input.studentNumber,
        name: input.studentName,
        campus: input.campus,
        programme: input.programme,
      },
      update: {
        name: input.studentName,
        campus: input.campus,
        programme: input.programme,
      },
    });

    return tx.supportRequest.create({
      data: {
        userId: user.id,
        concernText: input.concernText,
        selectedCategory: input.selectedCategory,
        studentUrgency: input.studentUrgency,
        preferredContact: input.preferredContact,
        categories: classification.categories,
        urgency: classification.urgency,
        emergencyFlagged: classification.emergencyFlagged,
        status,
        recommendation: {
          create: {
            summary: referral.summary,
            nextSteps: referral.nextSteps,
            services: {
              create: referral.services.map((entry) => ({
                serviceId: entry.serviceId,
                reason: entry.reason,
                rank: entry.rank,
              })),
            },
          },
        },
      },
      include: REQUEST_INCLUDE,
    });
  });

  await audit('REQUEST_CREATED', 'SupportRequest', request.id, {
    categories: classification.categories,
    urgency: classification.urgency,
    emergencyFlagged: classification.emergencyFlagged,
    status,
  });

  return request;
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
) {
  const request = await prisma.supportRequest.findUnique({
    where: { id: requestId },
    include: { feedback: true },
  });
  if (!request) {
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
