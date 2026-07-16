import type {
  ConcernRequest,
  Feedback,
  Recommendation,
  SubmissionResult,
} from '../types';
import type { ConcernFormData, FeedbackFormValues } from '../schemas/concern';
import { ApiError, clone, delay, uid } from './api';
import {
  buildRecommendation,
  checkEmergency,
  classifyCategories,
  classifyUrgency,
} from './classifier';
import { store } from './store';

export async function submitConcern(
  form: ConcernFormData,
): Promise<SubmissionResult> {
  await delay(1400);

  const emergencyFlagged = checkEmergency(form.concernText);
  const categories = classifyCategories(
    form.concernText,
    form.selectedCategory,
  );
  const urgency = classifyUrgency(
    form.concernText,
    form.studentUrgency,
    emergencyFlagged,
  );

  const request: ConcernRequest = {
    id: uid('req'),
    studentName: form.studentName,
    studentNumber: form.studentNumber,
    campus: form.campus,
    programme: form.programme,
    concernText: form.concernText,
    selectedCategory: form.selectedCategory,
    studentUrgency: form.studentUrgency,
    preferredContact: form.preferredContact,
    categories,
    urgency,
    emergencyFlagged,
    status:
      emergencyFlagged || urgency === 'HIGH' || urgency === 'CRITICAL'
        ? 'NEEDS_REVIEW'
        : 'COMPLETED',
    createdAt: new Date().toISOString(),
  };

  const retrieved = store.services.filter(
    (s) => s.isActive && categories.includes(s.category),
  );
  const fallback = store.services.filter(
    (s) => s.isActive && s.category === 'OTHER',
  );
  const grounded = retrieved.length > 0 ? retrieved : fallback;

  const recommendation = buildRecommendation(request, grounded);

  store.requests.unshift(request);
  store.recommendations.push(recommendation);

  return clone({ request, recommendation });
}

export async function getConcern(
  requestId: string,
): Promise<{ request: ConcernRequest; recommendation: Recommendation }> {
  await delay();
  const request = store.requests.find((r) => r.id === requestId);
  const recommendation = store.recommendations.find(
    (r) => r.requestId === requestId,
  );
  if (!request || !recommendation) {
    throw new ApiError('Request not found', 404);
  }
  return clone({ request, recommendation });
}

export async function getHistory(): Promise<ConcernRequest[]> {
  await delay();
  return clone(
    [...store.requests].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
  );
}

export async function submitFeedback(
  requestId: string,
  values: FeedbackFormValues,
): Promise<Feedback> {
  await delay();
  const request = store.requests.find((r) => r.id === requestId);
  if (!request) {
    throw new ApiError('Request not found', 404);
  }
  if (request.feedback) {
    throw new ApiError('Feedback has already been submitted', 409);
  }
  const feedback: Feedback = {
    rating: values.rating,
    wasHelpful: values.wasHelpful,
    comment: values.comment || undefined,
    createdAt: new Date().toISOString(),
  };
  request.feedback = feedback;
  return clone(feedback);
}
