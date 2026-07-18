import type { Category, RequestStatus, Urgency } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { ApiError } from '../utils/ApiError';
import { audit } from './audit.service';

const ALL_URGENCIES: Urgency[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const ADMIN_REQUEST_INCLUDE = {
  user: {
    // Includes follow-up contact details (email/phone) — this shape is
    // served exclusively through requireAdmin routes.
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
  feedback: true,
} as const;

export interface AdminRequestFilters {
  status?: RequestStatus;
  urgency?: Urgency;
}

/**
 * Pure filter builder (exported for tests): an empty filter constrains
 * NOTHING, so the All Requests view includes every status — REVIEWED
 * and COMPLETED rows never disappear, they only leave the review queue
 * (which passes { status: 'NEEDS_REVIEW' }).
 */
export function buildRequestWhere(filters: AdminRequestFilters): {
  status?: RequestStatus;
  urgency?: Urgency;
} {
  return {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.urgency ? { urgency: filters.urgency } : {}),
  };
}

export async function listRequests(filters: AdminRequestFilters) {
  return prisma.supportRequest.findMany({
    where: buildRequestWhere(filters),
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: ADMIN_REQUEST_INCLUDE,
  });
}

export async function markRequestReviewed(id: string, adminId: string) {
  const existing = await prisma.supportRequest.findUnique({ where: { id } });
  if (!existing) {
    throw ApiError.notFound('Support request not found');
  }
  const updated = await prisma.supportRequest.update({
    where: { id },
    data: { status: 'REVIEWED' },
    include: ADMIN_REQUEST_INCLUDE,
  });
  await audit('REQUEST_REVIEWED', 'SupportRequest', id, {
    previousStatus: existing.status,
    reviewedByAdminId: adminId,
  });
  return updated;
}

export async function getDashboard() {
  const [
    totalRequests,
    needsReview,
    flaggedEmergencies,
    activeServices,
    ratingAggregate,
    urgencyGroups,
    categoryRows,
    recentRequests,
  ] = await Promise.all([
    prisma.supportRequest.count(),
    prisma.supportRequest.count({ where: { status: 'NEEDS_REVIEW' } }),
    prisma.supportRequest.count({ where: { emergencyFlagged: true } }),
    prisma.supportService.count({ where: { isActive: true } }),
    prisma.feedback.aggregate({ _avg: { rating: true }, _count: true }),
    prisma.supportRequest.groupBy({ by: ['urgency'], _count: { _all: true } }),
    prisma.supportRequest.findMany({ select: { categories: true } }),
    prisma.supportRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        user: { select: { id: true, name: true, studentNumber: true } },
      },
    }),
  ]);

  // categories is an array column, so counting happens in memory.
  const categoryCounts = new Map<Category, number>();
  for (const row of categoryRows) {
    for (const category of row.categories) {
      categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
    }
  }

  return {
    totals: {
      requests: totalRequests,
      needsReview,
      flaggedEmergencies,
      activeServices,
    },
    feedback: {
      count: ratingAggregate._count,
      averageRating:
        ratingAggregate._avg.rating !== null
          ? Math.round(ratingAggregate._avg.rating * 10) / 10
          : null,
    },
    byUrgency: ALL_URGENCIES.map((urgency) => ({
      urgency,
      count:
        urgencyGroups.find((g) => g.urgency === urgency)?._count._all ?? 0,
    })),
    byCategory: [...categoryCounts.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count),
    recentRequests: recentRequests.map((r) => ({
      id: r.id,
      student: r.user,
      urgency: r.urgency,
      status: r.status,
      emergencyFlagged: r.emergencyFlagged,
      categories: r.categories,
      createdAt: r.createdAt,
    })),
  };
}
