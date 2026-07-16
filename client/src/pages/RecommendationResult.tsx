import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, MessageSquarePlus, Star } from 'lucide-react';
import { useConcern, useSubmitFeedback } from '../hooks/useConcerns';
import { cn, formatDateTime } from '../lib/utils';
import { PageHeader } from '../components/PageHeader';
import { EmergencyBanner } from '../components/EmergencyBanner';
import { RecommendationPanel } from '../components/RecommendationPanel';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';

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
      <div className="card flex items-center gap-3 bg-emerald-50 p-6">
        <CheckCircle2
          className="h-6 w-6 shrink-0 text-emerald-700"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-emerald-900">
          Thank you — your feedback helps us improve routing for other
          students.
        </p>
      </div>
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
  const concernQuery = useConcern(requestId);

  if (concernQuery.isPending) {
    return <LoadingState label="Loading your recommendation…" />;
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

      {request.emergencyFlagged && <EmergencyBanner />}

      <section className="card p-6" aria-labelledby="your-concern-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="your-concern-heading"
            className="text-lg font-bold text-navy-900"
          >
            What you told us
          </h2>
          <span className="rounded-md bg-navy-50 px-2 py-1 font-mono text-xs text-navy-600">
            Ref: {request.id}
          </span>
        </div>
        <blockquote className="mt-3 whitespace-pre-wrap break-words border-l-4 border-navy-100 pl-4 text-sm leading-7 text-navy-600">
          {request.concernText}
        </blockquote>
      </section>

      <RecommendationPanel request={request} recommendation={recommendation} />

      {!request.feedback && <FeedbackSection requestId={request.id} />}

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-xs leading-5 text-navy-500"
      >
        This recommendation was generated by CampusCare AI using only the
        university's registered support services. It is routing guidance, not
        medical or professional advice. If your situation changes or feels
        urgent, contact the emergency numbers on the{' '}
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
