import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import type { SupportService } from '../types';
import { CATEGORY_META } from '../lib/constants';

interface SupportServiceCardProps {
  service: SupportService;
  highlightReason?: string;
}

export function SupportServiceCard({
  service,
  highlightReason,
}: SupportServiceCardProps) {
  return (
    <article className="card flex h-full flex-col p-5 transition-shadow hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words text-base font-semibold leading-6 text-navy-900">
          {service.name}
        </h3>
        <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-inset ring-teal-200">
          {CATEGORY_META[service.category].label}
        </span>
      </div>

      <p className="mt-2 text-sm leading-6 text-navy-600">
        {service.description}
      </p>

      {highlightReason && (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          <span className="font-semibold">Why this service: </span>
          {highlightReason}
        </p>
      )}

      <dl className="mt-4 grid grid-cols-[1rem_1fr] items-start gap-x-2.5 gap-y-2.5 border-t border-navy-100 pt-4 text-sm text-navy-700">
        <Mail
          className="mt-0.5 h-4 w-4 text-emerald-700"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <dt className="sr-only">Email</dt>
          <dd>
            <a
              href={`mailto:${service.contactEmail}`}
              className="break-all font-medium text-emerald-800 underline-offset-2 hover:underline"
            >
              {service.contactEmail}
            </a>
          </dd>
        </div>
        <Phone
          className="mt-0.5 h-4 w-4 text-emerald-700"
          aria-hidden="true"
        />
        <div>
          <dt className="sr-only">Phone</dt>
          <dd>{service.phone}</dd>
        </div>
        <MapPin
          className="mt-0.5 h-4 w-4 text-emerald-700"
          aria-hidden="true"
        />
        <div>
          <dt className="sr-only">Location</dt>
          <dd>{service.location}</dd>
        </div>
        <Clock
          className="mt-0.5 h-4 w-4 text-emerald-700"
          aria-hidden="true"
        />
        <div>
          <dt className="sr-only">Hours</dt>
          <dd>{service.hours}</dd>
        </div>
      </dl>

      {service.url && (
        <div className="mt-auto pt-4">
          <a
            href={service.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            aria-label={`Visit the ${service.name} website (opens in a new tab)`}
          >
            Visit website
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}
    </article>
  );
}
