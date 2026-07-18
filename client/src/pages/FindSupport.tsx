import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, SendHorizonal, UserRound } from 'lucide-react';
import {
  concernFormSchema,
  toConcernPayload,
  type ConcernFormValues,
} from '../schemas/concern';
import {
  CATEGORIES,
  CATEGORY_META,
  CONTACT_METHODS,
  URGENCIES,
  URGENCY_META,
} from '../lib/constants';
import { cn } from '../lib/utils';
import { useAuth } from '../hooks/useAuth';
import { useSubmitConcern } from '../hooks/useConcerns';
import { ApiError } from '../services/http';
import { PageHeader } from '../components/PageHeader';
import { EmergencyBanner } from '../components/EmergencyBanner';
import { ErrorState } from '../components/ErrorState';

export function FindSupport() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const submitConcern = useSubmitConcern();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ConcernFormValues>({
    resolver: zodResolver(concernFormSchema),
    defaultValues: {
      concernText: '',
      selectedCategory: '',
      studentUrgency: 'MEDIUM',
      preferredContact: 'EMAIL',
      phone: user?.phone ?? '',
      availabilityNote: '',
      consent: false,
    },
  });

  const concernText = watch('concernText');
  const preferredContact = watch('preferredContact');

  const onSubmit = handleSubmit((values) => {
    // Guard against duplicate submissions (double-click, double-enter).
    if (submitConcern.isPending) return;
    submitConcern.mutate(toConcernPayload(values), {
      onSuccess: (result) => {
        navigate(`/recommendation/${result.request.id}`);
      },
    });
  });

  const fieldError = (id: string, message?: string) =>
    message ? (
      <p id={id} role="alert" className="mt-1.5 text-sm text-red-700">
        {message}
      </p>
    ) : null;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Find support"
        description="Describe your concern and we will match you with the right university support service. Your request is confidential and only used to route you to help."
      />

      <div className="mb-8">
        <EmergencyBanner />
      </div>

      {submitConcern.isError && (
        <div className="mb-8">
          <ErrorState
            title="We could not process your request"
            message={
              submitConcern.error instanceof ApiError
                ? submitConcern.error.message
                : 'Something went wrong while analysing your concern. Please try submitting again.'
            }
            onRetry={() => submitConcern.reset()}
          />
        </div>
      )}

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        onSubmit={onSubmit}
        noValidate
        className="card space-y-8 p-6 sm:p-8"
      >
        <p className="text-sm text-navy-500">
          All fields are required unless marked optional.
        </p>

        {user && (
          <div className="flex items-start gap-3 rounded-lg bg-navy-50/70 px-4 py-3">
            <UserRound
              className="mt-0.5 h-4 w-4 shrink-0 text-navy-500"
              aria-hidden="true"
            />
            <p className="text-sm leading-6 text-navy-700">
              Submitting as{' '}
              <span className="font-semibold text-navy-900">{user.name}</span>{' '}
              ({user.studentNumber}) · {user.campus} · {user.programme}. These
              details come from your account profile.
            </p>
          </div>
        )}

        <fieldset className="space-y-5">
          <legend className="text-base font-bold text-navy-900">
            Your concern
          </legend>

          <div>
            <label htmlFor="concernText" className="label">
              Describe your concern
            </label>
            <textarea
              id="concernText"
              rows={6}
              placeholder="Tell us what is going on in your own words. The more detail you give, the better we can route you."
              className={cn(
                'input resize-y',
                errors.concernText && 'input-error',
              )}
              aria-invalid={Boolean(errors.concernText)}
              aria-describedby={
                errors.concernText
                  ? 'concernText-error concernText-count'
                  : 'concernText-count'
              }
              {...register('concernText')}
            />
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <div>
                {fieldError('concernText-error', errors.concernText?.message)}
              </div>
              <p
                id="concernText-count"
                className="shrink-0 text-xs tabular-nums text-navy-500"
              >
                {concernText.length}/2000
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="selectedCategory" className="label">
              Category <span className="font-normal text-navy-500">(optional)</span>
            </label>
            <select
              id="selectedCategory"
              className="input"
              {...register('selectedCategory')}
            >
              <option value="">Let CampusCare AI decide</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_META[category].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="label" id="urgency-label">
              How urgent is this for you?
            </span>
            <div
              role="radiogroup"
              aria-labelledby="urgency-label"
              className="grid gap-2 sm:grid-cols-2"
            >
              {URGENCIES.map((urgency) => (
                <label
                  key={urgency}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-navy-200 bg-white p-3 transition-colors hover:border-emerald-500 has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50/60 has-[:checked]:ring-1 has-[:checked]:ring-emerald-600"
                >
                  <input
                    type="radio"
                    value={urgency}
                    className="mt-1 h-4 w-4 accent-emerald-700"
                    {...register('studentUrgency')}
                  />
                  <span>
                    <span className="block text-sm font-semibold text-navy-900">
                      {URGENCY_META[urgency].label}
                    </span>
                    <span className="block text-sm text-navy-600">
                      {URGENCY_META[urgency].description}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            {fieldError('studentUrgency-error', errors.studentUrgency?.message)}
          </div>

          <div>
            <label htmlFor="preferredContact" className="label">
              Preferred contact method
            </label>
            <select
              id="preferredContact"
              className={cn('input', errors.preferredContact && 'input-error')}
              aria-invalid={Boolean(errors.preferredContact)}
              aria-describedby={
                errors.preferredContact ? 'preferredContact-error' : undefined
              }
              {...register('preferredContact')}
            >
              {CONTACT_METHODS.map((method) => (
                <option key={method.value} value={method.value}>
                  {method.label}
                </option>
              ))}
            </select>
            {fieldError(
              'preferredContact-error',
              errors.preferredContact?.message,
            )}

            {preferredContact === 'EMAIL' && user && (
              <p className="mt-3 rounded-lg bg-navy-50/70 px-3 py-2 text-sm leading-6 text-navy-700">
                University staff may contact you at{' '}
                <span className="font-semibold break-all">{user.email}</span> —
                your account email, so you don't need to re-enter it.
              </p>
            )}

            {preferredContact === 'PHONE' && (
              <div className="mt-3">
                <label htmlFor="contact-phone" className="label">
                  Phone number for this follow-up
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="e.g. 082 123 4567"
                  className={cn('input', errors.phone && 'input-error')}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={
                    errors.phone ? 'contact-phone-error' : 'contact-phone-hint'
                  }
                  {...register('phone')}
                />
                <p
                  id="contact-phone-hint"
                  className="mt-1.5 text-xs leading-5 text-navy-500"
                >
                  Used only so support staff can call you back about this
                  request. It is saved to your profile for next time.
                </p>
                {fieldError('contact-phone-error', errors.phone?.message)}
              </div>
            )}

            {preferredContact === 'IN_PERSON' && user && (
              <div className="mt-3 space-y-3">
                <p className="rounded-lg bg-navy-50/70 px-3 py-2 text-sm leading-6 text-navy-700">
                  We'll use your campus from your profile:{' '}
                  <span className="font-semibold">{user.campus}</span>. The
                  service will confirm any appointment with you — one is not
                  booked automatically.
                </p>
                <div>
                  <label htmlFor="availability-note" className="label">
                    When are you usually available?{' '}
                    <span className="font-normal text-navy-500">(optional)</span>
                  </label>
                  <input
                    id="availability-note"
                    type="text"
                    maxLength={200}
                    placeholder="e.g. weekday mornings before 11:00"
                    className={cn(
                      'input',
                      errors.availabilityNote && 'input-error',
                    )}
                    aria-invalid={Boolean(errors.availabilityNote)}
                    {...register('availabilityNote')}
                  />
                  {fieldError(
                    'availability-note-error',
                    errors.availabilityNote?.message,
                  )}
                </div>
              </div>
            )}
          </div>
        </fieldset>

        <fieldset>
          <legend className="sr-only">Consent</legend>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded accent-emerald-700"
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? 'consent-error' : undefined}
              {...register('consent')}
            />
            <span className="text-sm leading-6 text-navy-700">
              I consent to CampusCare AI processing this information to
              recommend university support services. I understand this is a
              routing tool, not a medical, counselling or emergency service,
              and that urgent cases may be shared with university staff for
              follow-up.
            </span>
          </label>
          {fieldError('consent-error', errors.consent?.message)}
        </fieldset>

        <div className="flex flex-col gap-3 border-t border-navy-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-navy-500">
            Analysis usually takes a few seconds. You will see your
            recommendation immediately.
          </p>
          <button
            type="submit"
            className="btn-primary sm:min-w-48"
            disabled={submitConcern.isPending}
          >
            {submitConcern.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Analysing your concern…
              </>
            ) : (
              <>
                Submit and get support
                <SendHorizonal className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </motion.form>
    </div>
  );
}
