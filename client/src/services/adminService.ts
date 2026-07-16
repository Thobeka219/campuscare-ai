import type {
  AdminRequestFilters,
  AdminStats,
  Category,
  ConcernRequest,
  ServiceInput,
  SupportService,
  Urgency,
} from '../types';
import { CATEGORIES, URGENCIES } from '../lib/constants';
import { ApiError, clone, delay, uid } from './api';
import { store } from './store';

export async function getAdminStats(): Promise<AdminStats> {
  await delay();
  const requests = store.requests;
  const withFeedback = requests.filter((r) => r.feedback);

  const byCategory = CATEGORIES.map((category: Category) => ({
    category,
    count: requests.filter((r) => r.categories.includes(category)).length,
  })).filter((entry) => entry.count > 0);

  const byUrgency = URGENCIES.map((urgency: Urgency) => ({
    urgency,
    count: requests.filter((r) => r.urgency === urgency).length,
  }));

  return clone({
    totalRequests: requests.length,
    needsReview: requests.filter((r) => r.status === 'NEEDS_REVIEW').length,
    flaggedEmergencies: requests.filter((r) => r.emergencyFlagged).length,
    averageRating:
      withFeedback.length > 0
        ? Math.round(
            (withFeedback.reduce((sum, r) => sum + (r.feedback?.rating ?? 0), 0) /
              withFeedback.length) *
              10,
          ) / 10
        : null,
    feedbackCount: withFeedback.length,
    byCategory,
    byUrgency,
  });
}

export async function getAdminRequests(
  filters: AdminRequestFilters = {},
): Promise<ConcernRequest[]> {
  await delay();
  let results = [...store.requests];
  if (filters.status) {
    results = results.filter((r) => r.status === filters.status);
  }
  if (filters.urgency) {
    results = results.filter((r) => r.urgency === filters.urgency);
  }
  results.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  return clone(results);
}

export async function markRequestReviewed(
  requestId: string,
): Promise<ConcernRequest> {
  await delay();
  const request = store.requests.find((r) => r.id === requestId);
  if (!request) {
    throw new ApiError('Request not found', 404);
  }
  request.status = 'REVIEWED';
  return clone(request);
}

export async function getAllServices(): Promise<SupportService[]> {
  await delay();
  return clone(store.services);
}

export async function createService(
  input: ServiceInput,
): Promise<SupportService> {
  await delay();
  const service: SupportService = { id: uid('svc'), ...input };
  store.services.push(service);
  return clone(service);
}

export async function updateService(
  id: string,
  input: ServiceInput,
): Promise<SupportService> {
  await delay();
  const service = store.services.find((s) => s.id === id);
  if (!service) {
    throw new ApiError('Service not found', 404);
  }
  Object.assign(service, input);
  return clone(service);
}

export async function deactivateService(id: string): Promise<SupportService> {
  await delay();
  const service = store.services.find((s) => s.id === id);
  if (!service) {
    throw new ApiError('Service not found', 404);
  }
  service.isActive = false;
  return clone(service);
}
