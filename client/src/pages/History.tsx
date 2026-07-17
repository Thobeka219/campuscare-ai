import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, TriangleAlert } from 'lucide-react';
import { CATEGORY_META, URGENCY_META } from '../lib/constants';
import { cn, formatDateTime, truncate } from '../lib/utils';
import { useHistory } from '../hooks/useConcerns';
import { PageHeader } from '../components/PageHeader';
import { UrgencyBadge } from '../components/UrgencyBadge';
import { StatusBadge } from '../components/StatusBadge';
import { CardSkeleton, SkeletonGroup } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';

export function History() {
  const historyQuery = useHistory();

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="My support requests"
        description="Every concern you have submitted, with its urgency, status and recommendation."
        actions={
          <Link to="/find-support" className="btn-primary">
            New request
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      {historyQuery.isPending ? (
        <SkeletonGroup label="Loading your requests">
          <div className="space-y-4">
            <CardSkeleton lines={3} />
            <CardSkeleton lines={3} />
            <CardSkeleton lines={3} />
          </div>
        </SkeletonGroup>
      ) : historyQuery.isError ? (
        <ErrorState onRetry={() => historyQuery.refetch()} />
      ) : historyQuery.data.length === 0 ? (
        <EmptyState
          title="No requests on this device yet"
          message="When you submit a concern, it appears here with its urgency, status and recommendation — so you can pick up where you left off."
          action={
            <Link to="/find-support" className="btn-primary">
              Find support now
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {historyQuery.data.map((request, index) => (
            <motion.li
              key={request.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: Math.min(index * 0.05, 0.3),
                ease: 'easeOut',
              }}
            >
              <Link
                to={`/recommendation/${request.id}`}
                aria-label={`View recommendation for your request from ${formatDateTime(request.createdAt)}`}
                className={cn(
                  'card block p-5 transition-shadow hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600',
                  URGENCY_META[request.urgency].accentClasses,
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <UrgencyBadge urgency={request.urgency} />
                  <StatusBadge status={request.status} />
                  {request.emergencyFlagged && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-800 ring-1 ring-inset ring-red-200">
                      <TriangleAlert className="h-3 w-3" aria-hidden="true" />
                      Emergency flagged
                    </span>
                  )}
                  <span className="ml-auto text-xs text-navy-500">
                    {formatDateTime(request.createdAt)}
                  </span>
                </div>

                <p className="mt-3 break-words text-sm leading-6 text-navy-800">
                  {truncate(request.concernText, 180)}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {request.categories.map((category) => (
                    <span
                      key={category}
                      className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-inset ring-teal-200"
                    >
                      {CATEGORY_META[category].label}
                    </span>
                  ))}
                  <span className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-emerald-800">
                    View recommendation
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
