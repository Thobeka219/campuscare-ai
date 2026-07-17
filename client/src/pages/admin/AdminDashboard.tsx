import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCheck,
  ClipboardList,
  Hourglass,
  Settings,
  Star,
  TriangleAlert,
} from 'lucide-react';
import { CATEGORY_META, URGENCY_META } from '../../lib/constants';
import { cn, formatDateTime, truncate } from '../../lib/utils';
import {
  useAdminRequests,
  useAdminStats,
  useMarkReviewed,
} from '../../hooks/useAdmin';
import { PageHeader } from '../../components/PageHeader';
import { UrgencyBadge } from '../../components/UrgencyBadge';
import { StatusBadge } from '../../components/StatusBadge';
import { CardSkeleton, Skeleton, SkeletonGroup } from '../../components/Skeleton';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';

export function AdminDashboard() {
  const statsQuery = useAdminStats();
  const reviewQueueQuery = useAdminRequests({ status: 'NEEDS_REVIEW' });
  const markReviewed = useMarkReviewed();

  if (statsQuery.isPending || reviewQueueQuery.isPending) {
    return (
      <SkeletonGroup label="Loading dashboard">
        <Skeleton className="h-9 w-64" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card flex items-start gap-4 p-5">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-14" />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <CardSkeleton lines={5} />
          <CardSkeleton lines={5} />
        </div>
      </SkeletonGroup>
    );
  }

  if (statsQuery.isError || reviewQueueQuery.isError) {
    return (
      <ErrorState
        onRetry={() => {
          statsQuery.refetch();
          reviewQueueQuery.refetch();
        }}
      />
    );
  }

  const stats = statsQuery.data;
  const reviewQueue = reviewQueueQuery.data;
  const maxCategoryCount = Math.max(
    1,
    ...stats.byCategory.map((entry) => entry.count),
  );

  const statCards = [
    {
      label: 'Total requests',
      value: String(stats.totalRequests),
      icon: ClipboardList,
      accent: 'bg-navy-50 text-navy-700',
    },
    {
      label: 'Awaiting review',
      value: String(stats.needsReview),
      icon: Hourglass,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Emergency flags',
      value: String(stats.flaggedEmergencies),
      icon: TriangleAlert,
      accent: 'bg-red-50 text-red-700',
    },
    {
      label: 'Avg. feedback rating',
      value:
        stats.averageRating !== null
          ? `${stats.averageRating} / 5 (${stats.feedbackCount})`
          : 'No feedback yet',
      icon: Star,
      accent: 'bg-emerald-50 text-emerald-700',
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin dashboard"
        description="Monitor incoming concerns, review flagged cases and track how well routing is working."
        actions={
          <Link to="/admin/services" className="btn-secondary">
            <Settings className="h-4 w-4" aria-hidden="true" />
            Manage services
          </Link>
        }
      />

      <section
        aria-label="Key statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {statCards.map((card, index) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05, ease: 'easeOut' }}
            className="card flex items-start gap-4 p-5"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.accent}`}
            >
              <card.icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-navy-500">{card.label}</p>
              <p className="mt-1 text-xl font-bold text-navy-900">
                {card.value}
              </p>
            </div>
          </motion.div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6" aria-labelledby="by-category-heading">
          <h2
            id="by-category-heading"
            className="text-lg font-bold text-navy-900"
          >
            Requests by category
          </h2>
          {stats.byCategory.length === 0 ? (
            <p className="mt-3 text-sm text-navy-600">No requests yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {stats.byCategory.map((entry) => (
                <li key={entry.category}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-navy-800">
                      {CATEGORY_META[entry.category].label}
                    </span>
                    <span className="tabular-nums text-navy-600">
                      {entry.count}
                    </span>
                  </div>
                  <div
                    className="mt-1 h-2 w-full overflow-hidden rounded-full bg-navy-50"
                    role="presentation"
                  >
                    <div
                      className="h-full rounded-full bg-teal-600"
                      style={{
                        width: `${(entry.count / maxCategoryCount) * 100}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6" aria-labelledby="by-urgency-heading">
          <h2
            id="by-urgency-heading"
            className="text-lg font-bold text-navy-900"
          >
            Requests by urgency
          </h2>
          <ul className="mt-4 space-y-3">
            {stats.byUrgency.map((entry) => (
              <li
                key={entry.urgency}
                className="flex items-center justify-between rounded-lg bg-navy-50/60 px-4 py-3"
              >
                <UrgencyBadge urgency={entry.urgency} />
                <span className="text-sm font-bold tabular-nums text-navy-900">
                  {entry.count}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-5 text-navy-500">
            {URGENCY_META.CRITICAL.label} and{' '}
            {URGENCY_META.HIGH.label}-urgency requests are automatically added
            to the review queue below.
          </p>
        </section>
      </div>

      <section aria-labelledby="review-queue-heading">
        <h2
          id="review-queue-heading"
          className="mb-4 text-lg font-bold text-navy-900"
        >
          Review queue ({reviewQueue.length})
        </h2>
        {reviewQueue.length === 0 ? (
          <EmptyState
            title="Nothing to review"
            message="No requests are currently flagged for human review. New high-urgency or emergency-flagged requests will appear here."
          />
        ) : (
          <ul className="space-y-4">
            {reviewQueue.map((request) => (
              <li
                key={request.id}
                className={cn(
                  'card p-5 sm:p-6',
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
                  {truncate(request.concernText, 220)}
                </p>

                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-navy-50/60 px-3 py-2 text-xs text-navy-600">
                  <div>
                    <dt className="inline font-semibold">Student: </dt>
                    <dd className="inline">
                      {request.studentName} ({request.studentNumber})
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Campus: </dt>
                    <dd className="inline">{request.campus}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Contact: </dt>
                    <dd className="inline">{request.preferredContact}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-col gap-3 border-t border-navy-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <Link
                    to={`/recommendation/${request.id}`}
                    className="text-sm font-semibold text-emerald-800 underline-offset-2 hover:underline"
                  >
                    View recommendation
                  </Link>
                  <button
                    type="button"
                    className="btn-primary w-full sm:w-auto"
                    disabled={markReviewed.isPending}
                    aria-label={`Mark request from ${request.studentName || 'student'} as reviewed`}
                    onClick={() => markReviewed.mutate(request.id)}
                  >
                    <CheckCheck className="h-4 w-4" aria-hidden="true" />
                    {markReviewed.isPending ? 'Updating…' : 'Mark as reviewed'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
