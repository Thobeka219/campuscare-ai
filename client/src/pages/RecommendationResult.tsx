import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, MessageSquarePlus, Star } from 'lucide-react';
import type { Category } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useConcern, useSubmitFeedback } from '../hooks/useConcerns';
import { cn, formatDateTime } from '../lib/utils';
import { PageHeader } from '../components/PageHeader';
import { EmergencyBanner } from '../components/EmergencyBanner';
import { RecommendationPanel } from '../components/RecommendationPanel';
import { CardSkeleton, Skeleton, SkeletonGroup } from '../components/Skeleton';
import { ErrorState } from '../components/ErrorState';

/**
 * Supportive paraphrases used instead of echoing sensitive text back to
 * the student on safety-flagged requests.
 */
const CATEGORY_PHRASES: Record<Category, string> = {
  ACADEMIC: 'challenges with your studies',
  FINANCIAL: 'financial pressure',
  MENTAL_WELLNESS: 'your emotional wellbeing',
  DISABILITY: 'accessibility and support needs',
  ACCOMMODATION: 'your housing situation',
  FOOD_INSECURITY: 'access to food',
  CAREER_WIL: 'career and work-related concerns',
  REGISTRATION: 'registration matters',
  TECH_LMS: 'technology access issues',
  SAFETY_HARASSMENT: 'your safety',
  OTHER: 'a difficult situation',
};

function safeConcernSummary(categories: Category[]): string {
  const phrases = categories.map((c) => CATEGORY_PHRASES[c]);
  const joined =
    phrases.length > 1
      ? `${phrases.slice(0, -1).join(', ')} and ${phrases[phrases.length - 1]}`
      : (phrases[0] ?? 'a difficult situation');
  return `You shared that you are going through a difficult time involving ${joined}. Thank you for reaching out — your message has been routed confidentially to people who can help.`;
}

function FeedbackSection({ requestId }: { requestId: string }) {
  const submitFeedback = useSubmitFeedback(requestId);
  const [rating, setRating] = useState(0);
  const [wasHelpful, setWasHelpful] = useState<boolean | null>(null);
  const [comment, setComment] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const onSubmit = () => {
    if (rating < 1 || wasHelpful === null) {
      setValidationError(
        'Please choose a star rating and tell us whether the recommendation helped.',
      );
      return;
    }
    setValidationError(null);
    submitFeedback.mutate({
      rating,
      wasHelpful,
      comment: comment.trim() || undefined,
    });
  };

  if (submitFeedback.isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        role="status"
        className="card flex items-center gap-3 bg-emerald-50 p-6"
      >
        <CheckCircle2
          className="h-6 w-6 shrink-0 text-emerald-700"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-emerald-900">
          Thank you — your feedback helps us improve routing for other
          students.
        </p>
      </motion.div>
    );
  }

  return (
    <section className="card p-6" aria-labelledby="feedback-heading">
      <div className="flex items-center gap-2">
        <MessageSquarePlus
          className="h-5 w-5 text-emerald-700"
          aria-hidden="true"
        />
        <h2 id="feedback-heading" className="text-lg font-bold text-navy-900">
          Was this recommendation helpful?
        </h2>
      </div>

      <div className="mt-4 space-y-5">
        <div>
          <span className="label" id="rating-label">
            Rating
          </span>
          <div
            role="radiogroup"
            aria-labelledby="rating-label"
            className="flex gap-1"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} star${value > 1 ? 's' : ''}`}
                onClick={() => setRating(value)}
                className="rounded-lg p-1.5 transition-colors hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <Star
                  className={cn(
                    'h-6 w-6',
                    value <= rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-navy-300',
                  )}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="label" id="helpful-label">
            Did it point you to the right service?
          </span>
          <div
            role="radiogroup"
            aria-labelledby="helpful-label"
            className="flex gap-3"
          >
            <button
              type="button"
              role="radio"
              aria-checked={wasHelpful === true}
              onClick={() => setWasHelpful(true)}
              className={cn(
                'btn',
                wasHelpful === true
                  ? 'bg-emerald-700 text-white'
                  : 'border border-navy-200 bg-white text-navy-800 hover:bg-navy-50',
              )}
            >
              Yes
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={wasHelpful === false}
              onClick={() => setWasHelpful(false)}
              className={cn(
                'btn',
                wasHelpful === false
                  ? 'bg-navy-800 text-white'
                  : 'border border-navy-200 bg-white text-navy-800 hover:bg-navy-50',
              )}
            >
              No
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="feedback-comment" className="label">
            Comment{' '}
            <span className="font-normal text-navy-500">(optional)</span>
          </label>
          <textarea
            id="feedback-comment"
            rows={3}
            maxLength={500}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            className="input resize-y"
            placeholder="Anything we should know about this recommendation?"
          />
        </div>

        {validationError && (
          <p role="alert" className="text-sm text-red-700">
            {validationError}
          </p>
        )}
        {submitFeedback.isError && (
          <p role="alert" className="text-sm text-red-700">
            We could not save your feedback. Please try again.
          </p>
        )}

        <button
          type="button"
          onClick={onSubmit}
          disabled={submitFeedback.isPending}
          className="btn-primary"
        >
          {submitFeedback.isPending ? 'Sending…' : 'Send feedback'}
        </button>
      </div>
    </section>
  );
}

export function RecommendationResult() {
  const { requestId } = useParams<{ requestId: string }>();
  const { user } = useAuth();
  const concernQuery = useConcern(requestId);

  if (concernQuery.isPending) {
    return (
      <div className="mx-auto max-w-4xl">
        <SkeletonGroup label="Loading your recommendation">
          <Skeleton className="h-9 w-3/4 sm:w-2/5" />
          <Skeleton className="mt-3 h-4 w-1/2 sm:w-1/4" />
          <div className="mt-10 space-y-8">
            <div className="card space-y-3 p-6 sm:p-7">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-40 rounded-full" />
                <Skeleton className="h-6 w-28 rounded-full" />
              </div>
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <CardSkeleton lines={4} />
              <CardSkeleton lines={4} />
            </div>
          </div>
        </SkeletonGroup>
      </div>
    );
  }

  if (concernQuery.isError) {
    return (
      <ErrorState
        title="Recommendation not found"
        message="We could not find this recommendation. It may have expired or the link is incorrect."
        onRetry={() => concernQuery.refetch()}
      />
    );
  }

  const { request, recommendation } = concernQuery.data;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Your support recommendation"
        description={`Submitted ${formatDateTime(request.createdAt)}`}
        actions={
          <Link to="/find-support" className="btn-secondary">
            Submit another concern
          </Link>
        }
      />

      {request.emergencyFlagged && (
        <EmergencyBanner
          title="Your message suggests that you may need immediate support"
          intro="If you believe you are in immediate danger or may act on these thoughts, contact your local emergency services or a trusted person immediately. CampusCare AI is a routing assistant and is not an emergency response service."
        />
      )}

      <section
        className="card p-6 sm:p-7"
        aria-labelledby="your-concern-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="your-concern-heading"
            className="text-xl font-bold tracking-tight text-navy-900"
          >
            {request.emergencyFlagged
              ? 'Summary of your concern'
              : 'What you told us'}
          </h2>
          <span className="rounded-md bg-navy-50 px-2 py-1 font-mono text-xs text-navy-600">
            Ref: {request.id}
          </span>
        </div>
        {request.emergencyFlagged ? (
          <>
            <p className="mt-3 text-sm leading-7 text-navy-600">
              {safeConcernSummary(request.categories)}
            </p>
            <details className="group mt-4">
              <summary className="cursor-pointer text-sm font-semibold text-navy-500 underline-offset-2 transition-colors hover:text-navy-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2">
                View your original message
              </summary>
              <blockquote className="mt-3 whitespace-pre-wrap break-words border-l-4 border-navy-100 pl-4 text-sm leading-7 text-navy-600">
                {request.concernText}
              </blockquote>
            </details>
          </>
        ) : (
          <blockquote className="mt-3 whitespace-pre-wrap break-words border-l-4 border-navy-100 pl-4 text-sm leading-7 text-navy-600">
            {request.concernText}
          </blockquote>
        )}
      </section>

      <RecommendationPanel request={request} recommendation={recommendation} />

      {/* Feedback belongs to the request owner — an admin viewing a
          student's request should not be offered the form (the API
          would reject it anyway). */}
      {!request.feedback && user?.id === request.userId && (
        <FeedbackSection requestId={request.id} />
      )}

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-xs leading-5 text-navy-500"
      >
        If your situation changes or begins to feel urgent, contact the
        emergency numbers on the{' '}
        <Link
          to="/privacy-emergency"
          className="font-medium text-emerald-800 underline-offset-2 hover:underline"
        >
          Privacy &amp; Emergency page
        </Link>
        .
      </motion.p>
    </div>
  );
}
