import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import type { Category } from '../types';
import { CATEGORIES, CATEGORY_META } from '../lib/constants';
import { cn } from '../lib/utils';
import { useServices } from '../hooks/useServices';
import { PageHeader } from '../components/PageHeader';
import { SupportServiceCard } from '../components/SupportServiceCard';
import { CardSkeleton, SkeletonGroup } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';

function isCategory(value: string | null): value is Category {
  return value !== null && (CATEGORIES as string[]).includes(value);
}

export function ServicesDirectory() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawCategory = searchParams.get('category');
  const category = isCategory(rawCategory) ? rawCategory : undefined;
  const search = searchParams.get('q') ?? '';

  const servicesQuery = useServices({
    category,
    search: search || undefined,
  });

  const setCategory = (next?: Category) => {
    setSearchParams((params) => {
      if (next) {
        params.set('category', next);
      } else {
        params.delete('category');
      }
      return params;
    });
  };

  const setSearch = (value: string) => {
    setSearchParams(
      (params) => {
        if (value) {
          params.set('q', value);
        } else {
          params.delete('q');
        }
        return params;
      },
      { replace: true },
    );
  };

  return (
    <div>
      <PageHeader
        title="Support services directory"
        description="Every registered university support service in one place. Filter by category or search by name, keyword or location."
      />

      <div className="mb-6 space-y-4">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400"
            aria-hidden="true"
          />
          <label htmlFor="service-search" className="sr-only">
            Search services
          </label>
          <input
            id="service-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search services…"
            className="input pl-10"
          />
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by category"
        >
          <button
            type="button"
            onClick={() => setCategory(undefined)}
            aria-pressed={!category}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600',
              !category
                ? 'bg-navy-900 text-white'
                : 'bg-white text-navy-700 ring-1 ring-inset ring-navy-200 hover:bg-navy-50',
            )}
          >
            All categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600',
                category === cat
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white text-navy-700 ring-1 ring-inset ring-navy-200 hover:bg-navy-50',
              )}
            >
              {CATEGORY_META[cat].label}
            </button>
          ))}
        </div>
      </div>

      {servicesQuery.isPending ? (
        <SkeletonGroup label="Loading services">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <CardSkeleton key={index} lines={4} />
            ))}
          </div>
        </SkeletonGroup>
      ) : servicesQuery.isError ? (
        <ErrorState onRetry={() => servicesQuery.refetch()} />
      ) : servicesQuery.data.length === 0 ? (
        <EmptyState
          title="No services found"
          message="No services match your current filters. Try a different category or search term."
          action={
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSearchParams({})}
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <>
          <p aria-live="polite" className="mb-4 text-sm text-navy-500">
            Showing {servicesQuery.data.length}{' '}
            {servicesQuery.data.length === 1 ? 'service' : 'services'}
            {category ? ` in ${CATEGORY_META[category].label}` : ''}
          </p>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {servicesQuery.data.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: Math.min(index * 0.04, 0.3),
                ease: 'easeOut',
              }}
            >
                <SupportServiceCard service={service} />
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
