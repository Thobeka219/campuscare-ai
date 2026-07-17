import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, SendHorizonal } from 'lucide-react';
import {
  concernFormSchema,
  toConcernPayload,
  type ConcernFormValues,
} from '../schemas/concern';
import {
  CAMPUSES,
  CATEGORIES,
  CATEGORY_META,
  CONTACT_METHODS,
  URGENCIES,
  URGENCY_META,
} from '../lib/constants';
import { cn } from '../lib/utils';
import { useSubmitConcern } from '../hooks/useConcerns';
import { ApiError } from '../services/http';
import { PageHeader } from '../components/PageHeader';
import { EmergencyBanner } from '../components/EmergencyBanner';
import { ErrorState } from '../components/ErrorState';

export function FindSupport() {
  const navigate = useNavigate();
  const submitConcern = useSubmitConcern();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ConcernFormValues>({
    resolver: zodResolver(concernFormSchema),
    defaultValues: {
      studentName: '',
      studentNumber: '',
      campus: '',
      programme: '',
      concernText: '',
      selectedCategory: '',
      studentUrgency: 'MEDIUM',
      preferredContact: 'EMAIL',
      consent: false,
    },
  });

  const concernText = watch('concernText');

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

        <fieldset className="space-y-5">
          <legend className="text-base font-bold text-navy-900">
            About you
          </legend>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="studentName" className="label">
                Full name
              </label>
              <input
                id="studentName"
                type="text"
                autoComplete="name"
                className={cn('input', errors.studentName && 'input-error')}
                aria-invalid={Boolean(errors.studentName)}
                aria-describedby={
                  errors.studentName ? 'studentName-error' : undefined
                }
                {...register('studentName')}
              />
              {fieldError('studentName-error', errors.studentName?.message)}
            </div>

            <div>
              <label htmlFor="studentNumber" className="label">
                Student number
              </label>
              <input
                id="studentNumber"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                className={cn('input', errors.studentNumber && 'input-error')}
                aria-invalid={Boolean(errors.studentNumber)}
                aria-describedby={
                  errors.studentNumber ? 'studentNumber-error' : undefined
                }
                {...register('studentNumber')}
              />
              {fieldError('studentNumber-error', errors.studentNumber?.message)}
            </div>

            <div>
              <label htmlFor="campus" className="label">
                Campus
              </label>
              <select
                id="campus"
                className={cn('input', errors.campus && 'input-error')}
                aria-invalid={Boolean(errors.campus)}
                aria-describedby={errors.campus ? 'campus-error' : undefined}
                {...register('campus')}
              >
                <option value="">Select your campus…</option>
                {CAMPUSES.map((campus) => (
                  <option key={campus} value={campus}>
                    {campus}
                  </option>
                ))}
              </select>
              {fieldError('campus-error', errors.campus?.message)}
            </div>

            <div>
              <label htmlFor="programme" className="label">
                Programme / qualification
              </label>
              <input
                id="programme"
                type="text"
                placeholder="e.g. BCom Accounting"
                className={cn('input', errors.programme && 'input-error')}
                aria-invalid={Boolean(errors.programme)}
                aria-describedby={
                  errors.programme ? 'programme-error' : undefined
                }
                {...register('programme')}
              />
              {fieldError('programme-error', errors.programme?.message)}
            </div>
          </div>
        </fieldset>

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
