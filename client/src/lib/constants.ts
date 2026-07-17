import type {
  Category,
  ContactMethod,
  RequestStatus,
  Urgency,
} from '../types';

export const CATEGORY_META: Record<
  Category,
  { label: string; description: string }
> = {
  ACADEMIC: {
    label: 'Academic Support',
    description: 'Tutoring, study skills, writing help and exam preparation.',
  },
  FINANCIAL: {
    label: 'Financial Support',
    description: 'Bursaries, financial aid, NSFAS queries and fee assistance.',
  },
  MENTAL_WELLNESS: {
    label: 'Mental & Emotional Wellness',
    description: 'Counselling, stress management and emotional support.',
  },
  DISABILITY: {
    label: 'Disability Support',
    description: 'Accessible learning arrangements and assistive services.',
  },
  ACCOMMODATION: {
    label: 'Accommodation',
    description: 'Residence placements, housing queries and disputes.',
  },
  FOOD_INSECURITY: {
    label: 'Food Insecurity',
    description: 'Meal assistance programmes and food support.',
  },
  CAREER_WIL: {
    label: 'Career & Workplace Learning',
    description: 'Career guidance, CVs, internships and work-integrated learning.',
  },
  REGISTRATION: {
    label: 'Registration',
    description: 'Enrolment, module changes, timetables and registration blocks.',
  },
  TECH_LMS: {
    label: 'Technology & LMS Support',
    description: 'Learning platform access, Wi-Fi, devices and IT accounts.',
  },
  SAFETY_HARASSMENT: {
    label: 'Safety & Harassment',
    description: 'Campus safety, harassment reporting and protection services.',
  },
  OTHER: {
    label: 'Other',
    description: 'Anything that does not fit the categories above.',
  },
};

export const CATEGORIES = Object.keys(CATEGORY_META) as Category[];

export const URGENCY_META: Record<
  Urgency,
  {
    label: string;
    badgeClasses: string;
    /** Left accent border for cards, keyed to the urgency colour. */
    accentClasses: string;
    description: string;
  }
> = {
  LOW: {
    label: 'Low',
    badgeClasses: 'bg-navy-50 text-navy-700 ring-navy-200',
    accentClasses: 'border-l-4 border-l-navy-300',
    description: 'I would like help, but it is not time-sensitive.',
  },
  MEDIUM: {
    label: 'Medium',
    badgeClasses: 'bg-teal-50 text-teal-800 ring-teal-200',
    accentClasses: 'border-l-4 border-l-teal-500',
    description: 'This is affecting me and I need help soon.',
  },
  HIGH: {
    label: 'High',
    badgeClasses: 'bg-amber-50 text-amber-800 ring-amber-200',
    accentClasses: 'border-l-4 border-l-amber-500',
    description: 'This is serious and I need help this week.',
  },
  CRITICAL: {
    label: 'Critical',
    badgeClasses: 'bg-red-50 text-red-800 ring-red-200',
    accentClasses: 'border-l-4 border-l-red-600',
    description: 'I need urgent help right now.',
  },
};

export const URGENCIES = Object.keys(URGENCY_META) as Urgency[];

export const STATUS_META: Record<
  RequestStatus,
  { label: string; badgeClasses: string }
> = {
  COMPLETED: {
    label: 'Completed',
    badgeClasses: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  },
  NEEDS_REVIEW: {
    label: 'Needs review',
    badgeClasses: 'bg-amber-50 text-amber-800 ring-amber-200',
  },
  REVIEWED: {
    label: 'Reviewed',
    badgeClasses: 'bg-navy-50 text-navy-700 ring-navy-200',
  },
};

export const CONTACT_METHODS: { value: ContactMethod; label: string }[] = [
  { value: 'EMAIL', label: 'Email' },
  { value: 'PHONE', label: 'Phone call' },
  { value: 'IN_PERSON', label: 'In person' },
];

export const CAMPUSES = [
  'Main Campus',
  'City Campus',
  'Health Sciences Campus',
  'Distance / Online',
] as const;

export interface EmergencyContact {
  name: string;
  detail: string;
  available: string;
}

export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    name: 'Campus Protection Services',
    detail: '0800 111 222',
    available: '24/7',
  },
  {
    name: 'SADAG Mental Health Line',
    detail: '0800 567 567',
    available: '24/7',
  },
  {
    name: 'Suicide Crisis Helpline',
    detail: '0800 12 13 14',
    available: '24/7',
  },
  {
    name: 'National Emergency Services',
    detail: '10111 / 112',
    available: '24/7',
  },
];
