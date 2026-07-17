import type { ConcernRequest, Feedback, Recommendation, SubmissionResult } from '../types';
import type { ConcernFormData, FeedbackFormValues } from '../schemas/concern';
import { ApiError, api } from './http';
import {
  mapFeedback,
  mapRecommendation,
  mapRequest,
  type ApiFeedback,
  type ApiSupportRequest,
} from './mappers';

/**
 * The backend identifies students by student number and returns a user
 * id with each request. We remember the latest id locally so the
 * history page can load this student's requests without accounts.
 */
const USER_STORAGE_KEY = 'campuscare.userId';

export function getStoredUserId(): string | null {
  try {
    return localStorage.getItem(USER_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeUserId(userId: string | undefined): void {
  if (!userId) return;
  try {
    localStorage.setItem(USER_STORAGE_KEY, userId);
  } catch {
    // Storage unavailable (private mode) — history simply stays empty.
  }
}

interface CreateSupportRequestResponse {
  request: ApiSupportRequest;
}

function toResult(dto: ApiSupportRequest): {
  request: ConcernRequest;
  recommendation: Recommendation;
} {
  if (!dto.recommendation) {
    throw new ApiError(
      'The recommendation for this request is not available.',
      500,
      'MISSING_RECOMMENDATION',
    );
  }
  return {
    request: mapRequest(dto),
    recommendation: mapRecommendation(dto.recommendation),
  };
}

export async function submitConcern(
  form: ConcernFormData,
): Promise<SubmissionResult> {
  // Generous timeout: this endpoint may run two AI calls server-side.
  const data = await api<CreateSupportRequestResponse>('/support-requests', {
    method: 'POST',
    body: form,
    timeoutMs: 90_000,
  });
  const result = toResult(data.request);
  // Remember the identity ONLY for the student's own submission — never
  // when merely viewing a request (e.g. an admin opening a shared link),
  // which would silently overwrite this browser's history identity.
  storeUserId(result.request.userId);
  return result;
}

export async function getConcern(
  requestId: string,
): Promise<{ request: ConcernRequest; recommendation: Recommendation }> {
  const data = await api<{ request: ApiSupportRequest }>(
    `/support-requests/${encodeURIComponent(requestId)}`,
  );
  return toResult(data.request);
}

export async function getHistory(): Promise<ConcernRequest[]> {
  const userId = getStoredUserId();
  if (!userId) return [];
  const data = await api<{ items: ApiSupportRequest[] }>(
    `/users/${encodeURIComponent(userId)}/support-requests?page=1&pageSize=20`,
  );
  return data.items.map(mapRequest);
}

export async function submitFeedback(
  requestId: string,
  values: FeedbackFormValues,
): Promise<Feedback> {
  const data = await api<ApiFeedback>(
    `/support-requests/${encodeURIComponent(requestId)}/feedback`,
    { method: 'POST', body: values },
  );
  return mapFeedback(data);
}
