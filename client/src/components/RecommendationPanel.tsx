import { motion } from 'framer-motion';
import {
  CalendarClock,
  FileText,
  ListChecks,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { ConcernRequest, Recommendation } from '../types';
import { CATEGORY_META } from '../lib/constants';
import { SupportServiceCard } from './SupportServiceCard';
import { UrgencyBadge } from './UrgencyBadge';

interface RecommendationPanelProps {
  request: ConcernRequest;
  recommendation: Recommendation;
}

export function RecommendationPanel({
  request,
  recommendation,
}: RecommendationPanelProps) {
  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="card p-6 sm:p-7"
        aria-labelledby="recommendation-summary-heading"
      >
        <div className="flex flex-wrap items-center gap-2">
          {request.emergencyFlagged ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-700 px-3 py-1 text-xs font-semibold text-white">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Immediate Safety Support
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              AI-assisted referral
            </span>
          )}
          <UrgencyBadge urgency={request.urgency} />
          {request.categories.map((category) => (
            <span
              key={category}
              className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-inset ring-teal-200"
            >
              {CATEGORY_META[category].label}
            </span>
          ))}
        </div>
        <h2
          id="recommendation-summary-heading"
          className="mt-5 text-xl font-bold tracking-tight text-navy-900"
        >
          Our recommendation
        </h2>
        <p className="mt-3 text-sm leading-7 text-navy-700 sm:text-base">
          {recommendation.summary}
        </p>
      </motion.section>

      <section aria-labelledby="recommended-services-heading">
        <h2
          id="recommended-services-heading"
          className="mb-5 text-xl font-bold tracking-tight text-navy-900"
        >
          Recommended services
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {recommendation.services.map((entry, index) => (
            <motion.div
              key={entry.service.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: 0.1 + index * 0.08,
                ease: 'easeOut',
              }}
            >
              <SupportServiceCard
                service={entry.service}
                highlightReason={entry.reason}
              />
            </motion.div>
          ))}
        </div>
      </section>

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.25, ease: 'easeOut' }}
        className="card p-6 sm:p-7"
        aria-labelledby="next-steps-heading"
      >
        <div className="flex items-center gap-2">
          <ListChecks className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h2
            id="next-steps-heading"
            className="text-xl font-bold tracking-tight text-navy-900"
          >
            Suggested next steps
          </h2>
        </div>
        <ol className="mt-4 space-y-3">
          {recommendation.nextSteps.map((step, index) => (
            <li key={step} className="flex items-start gap-3">
              <span
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <span className="text-sm leading-6 text-navy-700">{step}</span>
            </li>
          ))}
        </ol>

        {(recommendation.documentsNeeded?.length ?? 0) > 0 && (
          <div className="mt-6 border-t border-navy-100 pt-5">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-navy-900">
                Have these ready
              </h3>
            </div>
            <ul className="mt-2 flex flex-wrap gap-2">
              {recommendation.documentsNeeded?.map((doc) => (
                <li
                  key={doc}
                  className="rounded-full bg-navy-50 px-3 py-1 text-sm text-navy-700"
                >
                  {doc}
                </li>
              ))}
            </ul>
          </div>
        )}

        {recommendation.appointmentGuidance && (
          <div className="mt-6 border-t border-navy-100 pt-5">
            <div className="flex items-center gap-2">
              <CalendarClock
                className="h-4 w-4 text-emerald-700"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-navy-900">
                Making contact
              </h3>
            </div>
            <p className="mt-2 text-sm leading-6 text-navy-700">
              {recommendation.appointmentGuidance}
            </p>
          </div>
        )}
      </motion.section>

      {(recommendation.disclaimer ||
        recommendation.source === 'deterministic-v1') && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.3 }}
          className="space-y-1 text-xs leading-5 text-navy-500"
        >
          {recommendation.source === 'deterministic-v1' && (
            <p>
              This recommendation was generated by the standard routing rules
              (AI assistance was unavailable). The services listed remain
              accurate.
            </p>
          )}
          {recommendation.disclaimer && <p>{recommendation.disclaimer}</p>}
        </motion.div>
      )}
    </div>
  );
}
