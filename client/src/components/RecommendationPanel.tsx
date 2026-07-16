import { motion } from 'framer-motion';
import { ListChecks, Sparkles } from 'lucide-react';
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
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="card p-6"
        aria-labelledby="recommendation-summary-heading"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-white">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI-assisted referral
          </span>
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
          className="mt-4 text-lg font-bold text-navy-900"
        >
          Our recommendation
        </h2>
        <p className="mt-2 text-sm leading-7 text-navy-700 sm:text-base">
          {recommendation.summary}
        </p>
      </motion.section>

      <section aria-labelledby="recommended-services-heading">
        <h2
          id="recommended-services-heading"
          className="mb-4 text-lg font-bold text-navy-900"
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
        className="card p-6"
        aria-labelledby="next-steps-heading"
      >
        <div className="flex items-center gap-2">
          <ListChecks className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h2 id="next-steps-heading" className="text-lg font-bold text-navy-900">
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
      </motion.section>
    </div>
  );
}
