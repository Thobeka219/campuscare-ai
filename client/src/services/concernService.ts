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
  // Identity comes from the authenticated session cookie server-side.
  // Generous timeout: this endpoint may run two AI calls.
  const data = await api<CreateSupportRequestResponse>('/support-requests', {
    method: 'POST',
    body: form,
    timeoutMs: 90_000,
  });
  return toResult(data.request);
}

export async function getConcern(
  requestId: string,
): Promise<{ request: ConcernRequest; recommendation: Recommendation }> {
  const data = await api<{ request: ApiSupportRequest }>(
    `/support-requests/${encodeURIComponent(requestId)}`,
  );
  return toResult(data.request);
}

export async function getHistory(userId: string): Promise<ConcernRequest[]> {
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
