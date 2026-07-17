import { PhoneCall, TriangleAlert } from 'lucide-react';
import { EMERGENCY_CONTACTS } from '../lib/constants';

interface EmergencyBannerProps {
  compact?: boolean;
  /** Optional heading override for context-specific wording. */
  title?: string;
  /** Optional body override for context-specific wording. */
  intro?: string;
}

export function EmergencyBanner({
  compact = false,
  title = 'In an emergency, contact a person right now',
  intro = 'CampusCare AI is a routing tool, not an emergency service. If you or someone else is in immediate danger or thinking about self-harm, please call one of these numbers first.',
}: EmergencyBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border-2 border-red-200 bg-red-50 p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <TriangleAlert
          className="mt-0.5 h-5 w-5 shrink-0 text-red-700"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h2 className="text-base font-bold text-red-900">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-red-800">{intro}</p>
          {!compact && (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {EMERGENCY_CONTACTS.map((contact) => (
                <li
                  key={contact.name}
                  className="flex items-center gap-2 rounded-lg bg-white/70 px-3 py-2"
                >
                  <PhoneCall
                    className="h-4 w-4 shrink-0 text-red-700"
                    aria-hidden="true"
                  />
                  <span className="text-sm text-red-900">
                    <span className="font-semibold">{contact.name}:</span>{' '}
                    {contact.detail}{' '}
                    <span className="text-red-700">({contact.available})</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
