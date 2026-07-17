import type {
  AdminRequestFilters,
  AdminStats,
  Category,
  ConcernRequest,
  ServiceInput,
  SupportService,
  Urgency,
} from '../types';
import { api } from './http';
import {
  mapRequest,
  mapService,
  type ApiSupportRequest,
  type ApiSupportService,
} from './mappers';

interface ApiDashboard {
  totals: {
    requests: number;
    needsReview: number;
    flaggedEmergencies: number;
    activeServices: number;
  };
  feedback: { count: number; averageRating: number | null };
  byUrgency: { urgency: Urgency; count: number }[];
  byCategory: { category: Category; count: number }[];
}

export async function getAdminStats(): Promise<AdminStats> {
  const data = await api<ApiDashboard>('/admin/dashboard');
  return {
    totalRequests: data.totals.requests,
    needsReview: data.totals.needsReview,
    flaggedEmergencies: data.totals.flaggedEmergencies,
    averageRating: data.feedback.averageRating,
    feedbackCount: data.feedback.count,
    byCategory: data.byCategory,
    byUrgency: data.byUrgency,
  };
}

export async function getAdminRequests(
  filters: AdminRequestFilters = {},
): Promise<ConcernRequest[]> {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.urgency) params.set('urgency', filters.urgency);
  const query = params.toString();
  const data = await api<ApiSupportRequest[]>(
    `/admin/requests${query ? `?${query}` : ''}`,
  );
  return data.map(mapRequest);
}

export async function markRequestReviewed(
  requestId: string,
): Promise<ConcernRequest> {
  const data = await api<ApiSupportRequest>(
    `/admin/requests/${encodeURIComponent(requestId)}/review`,
    { method: 'PATCH' },
  );
  return mapRequest(data);
}

export async function getAllServices(): Promise<SupportService[]> {
  const data = await api<ApiSupportService[]>('/services?includeInactive=true');
  return data.map(mapService);
}

export async function createService(
  input: ServiceInput,
): Promise<SupportService> {
  const data = await api<ApiSupportService>('/services', {
    method: 'POST',
    body: input,
  });
  return mapService(data);
}

export async function updateService(
  id: string,
  input: ServiceInput,
): Promise<SupportService> {
  const data = await api<ApiSupportService>(
    `/services/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      // Explicit null clears a previously saved URL on the backend.
      body: { ...input, url: input.url ?? null },
    },
  );
  return mapService(data);
}

export async function deactivateService(id: string): Promise<SupportService> {
  const data = await api<ApiSupportService>(
    `/services/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
  return mapService(data);
}
