import { env } from './env';

/**
 * Generic, configurable emergency message.
 *
 * No institution-specific phone numbers are hard-coded. Real contacts
 * are supplied via the EMERGENCY_CONTACTS environment variable (or a
 * future admin-settings table) in the form:
 *
 *   EMERGENCY_CONTACTS="Name|Detail|Availability,Name|Detail|Availability"
 *   e.g. "Campus Protection|0800 000 000|24/7,Crisis Line|0800 111 222|24/7"
 *
 * The wording deliberately never claims the student is safe and never
 * diagnoses — it only prioritises reaching a human immediately.
 */

export interface EmergencyContact {
  name: string;
  detail: string;
  availability?: string;
}

export interface EmergencyMessage {
  headline: string;
  body: string;
  contacts: EmergencyContact[];
  /** False when running on unconfigured defaults. */
  configured: boolean;
}

const DEFAULT_HEADLINE = 'Please reach a person who can help you right now';

const DEFAULT_BODY =
  'Your message suggests you may be in immediate distress or danger. ' +
  'This tool routes students to support services — it cannot respond to ' +
  'emergencies and cannot assess your situation. Please contact one of ' +
  'the emergency contacts below, your local emergency services, or a ' +
  'trusted person near you before anything else. The support services in ' +
  'this recommendation can help afterwards.';

const FALLBACK_CONTACTS: EmergencyContact[] = [
  {
    name: 'National emergency services',
    detail: 'Dial your national emergency number',
    availability: '24/7',
  },
  {
    name: 'Campus protection / security',
    detail: "See your university's official emergency contacts",
    availability: '24/7',
  },
];

function parseContacts(raw: string | undefined): EmergencyContact[] | null {
  if (!raw || raw.trim() === '') return null;
  const contacts = raw
    .split(',')
    .map((entry) => entry.split('|').map((part) => part.trim()))
    .filter((parts) => parts.length >= 2 && parts[0] !== '' && parts[1] !== '')
    .map(([name, detail, availability]) => ({
      name,
      detail,
      ...(availability ? { availability } : {}),
    }));
  return contacts.length > 0 ? contacts : null;
}

export function getEmergencyMessage(): EmergencyMessage {
  const configuredContacts = parseContacts(env.EMERGENCY_CONTACTS);
  return {
    headline: DEFAULT_HEADLINE,
    body: env.EMERGENCY_MESSAGE_BODY?.trim() || DEFAULT_BODY,
    contacts: configuredContacts ?? FALLBACK_CONTACTS,
    configured: configuredContacts !== null,
  };
}
