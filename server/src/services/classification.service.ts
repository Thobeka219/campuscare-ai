import type { Category, ContactMethod, SupportService, Urgency } from '@prisma/client';
import type { SafetyAssessment } from '../safety/safety.service';
import type { SafetyCategory } from '../safety/indicators';
import { getEmergencyMessage } from '../config/emergency';

/**
 * Deterministic classification and referral generation.
 *
 * This module is the seam where the OpenAI calls plug in during the AI
 * phase: `classifyConcern` becomes an AI call with a JSON-schema output,
 * and `buildReferral` becomes a grounded generation over the retrieved
 * services. The deterministic versions below remain as the fallback
 * path. The safety assessment is produced BEFORE this module runs and
 * can only raise urgency here — never lower it.
 */

/** Routes safety categories to the support categories that own them. */
export const SAFETY_TO_SUPPORT_CATEGORY: Record<SafetyCategory, Category> = {
  SUICIDE: 'MENTAL_WELLNESS',
  SELF_HARM: 'MENTAL_WELLNESS',
  IMMEDIATE_DANGER: 'SAFETY_HARASSMENT',
  ABUSE: 'SAFETY_HARASSMENT',
  VIOLENCE_TOWARD_OTHERS: 'SAFETY_HARASSMENT',
  MEDICAL_EMERGENCY: 'OTHER',
};

const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  ACADEMIC: [
    'fail', 'failing', 'exam', 'test', 'study', 'tutor', 'assignment',
    'marks', 'grades', 'module', 'lecture',
  ],
  FINANCIAL: [
    'nsfas', 'money', 'fees', 'bursary', 'funding', 'allowance',
    'afford', 'debt', 'payment',
  ],
  MENTAL_WELLNESS: [
    'anxious', 'anxiety', 'depress', 'stress', 'overwhelm', 'lonely',
    'panic', 'counsell', 'therapy', 'hopeless', 'cry',
  ],
  DISABILITY: [
    'disability', 'wheelchair', 'accessible', 'concession', 'extra time',
    'screen reader', 'hearing', 'visually',
  ],
  ACCOMMODATION: [
    'residence', 'res ', 'housing', 'accommodation', 'landlord', 'lease',
    'evict', 'homeless',
  ],
  FOOD_INSECURITY: [
    'food', 'hungry', 'hunger', 'meal', 'groceries', 'skipping meals',
  ],
  CAREER_WIL: [
    'career', 'cv', 'internship', 'job', 'placement', 'work-integrated',
    'workplace learning', 'interview', 'graduate',
  ],
  REGISTRATION: [
    'register', 'registration', 'enrol', 'timetable', 'module change',
    'add module', 'cancel module', 'curriculum',
  ],
  TECH_LMS: [
    'lms', 'moodle', 'blackboard', 'wifi', 'wi-fi', 'password', 'laptop',
    'login', 'log in', 'online platform', 'email account', 'portal',
  ],
  SAFETY_HARASSMENT: [
    'harass', 'unsafe', 'safety', 'threat', 'stalk', 'violence',
    'discriminat', 'bully', 'security',
  ],
  OTHER: [],
};

const CATEGORY_LABELS: Record<Category, string> = {
  ACADEMIC: 'academic support',
  FINANCIAL: 'financial support',
  MENTAL_WELLNESS: 'mental and emotional wellness',
  DISABILITY: 'disability support',
  ACCOMMODATION: 'accommodation',
  FOOD_INSECURITY: 'food insecurity',
  CAREER_WIL: 'career and workplace learning',
  REGISTRATION: 'registration',
  TECH_LMS: 'technology and LMS support',
  SAFETY_HARASSMENT: 'safety and harassment',
  OTHER: 'general student support',
};

const URGENCY_ORDER: Urgency[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const URGENT_SIGNALS = [
  'urgent', 'immediately', 'today', 'tomorrow', 'deadline', 'evict',
  'skipping meals', 'cannot afford', 'no food',
];

export interface ClassificationResult {
  categories: Category[];
  urgency: Urgency;
  emergencyFlagged: boolean;
}

export function classifyConcern(
  concernText: string,
  studentUrgency: Urgency,
  safety: SafetyAssessment,
  selectedCategory?: Category,
): ClassificationResult {
  const emergencyFlagged = safety.requiresEmergencyMessage;
  const lower = concernText.toLowerCase();

  const scored = (Object.keys(CATEGORY_KEYWORDS) as Category[])
    .map((category) => ({
      category,
      score: CATEGORY_KEYWORDS[category].filter((kw) => lower.includes(kw))
        .length,
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((entry) => entry.category);

  const categories = new Set<Category>(scored);
  if (selectedCategory) categories.add(selectedCategory);
  // Route flagged concerns to the services that own the safety domain.
  for (const match of safety.matchedIndicators) {
    categories.add(SAFETY_TO_SUPPORT_CATEGORY[match.category]);
  }
  if (categories.size === 0) categories.add('OTHER');

  // Urgency: the maximum of the student's own rating, keyword signals
  // and the safety layer's suggestion. The safety layer only raises.
  const signalled = URGENT_SIGNALS.some((s) => lower.includes(s));
  const candidates = [
    URGENCY_ORDER.indexOf(studentUrgency),
    signalled ? URGENCY_ORDER.indexOf('HIGH') : 0,
    safety.suggestedUrgency
      ? URGENCY_ORDER.indexOf(safety.suggestedUrgency)
      : 0,
  ];
  const urgency = URGENCY_ORDER[Math.max(...candidates)];

  return {
    categories: [...categories].slice(0, 3),
    urgency,
    emergencyFlagged,
  };
}

export interface ReferralService {
  serviceId: string;
  reason: string;
  rank: number;
}

export interface Referral {
  summary: string;
  nextSteps: string[];
  services: ReferralService[];
}

export function buildReferral(
  classification: ClassificationResult,
  preferredContact: ContactMethod,
  retrievedServices: SupportService[],
): Referral {
  const top = retrievedServices.slice(0, 3);

  const categoryLabels = classification.categories
    .map((c) => CATEGORY_LABELS[c])
    .join(' and ');

  // Urgent cases lead with immediate human support, never with routing.
  const lead = classification.emergencyFlagged
    ? `${getEmergencyMessage().body}`
    : `Based on your description, your concern relates to ${categoryLabels}.`;

  const names = top.map((s) => s.name);
  const serviceSentence =
    names.length > 1
      ? `${names[0]} is the best starting point, and ${names[1]} can provide additional support.`
      : names.length === 1
        ? `${names[0]} is the best starting point for this concern.`
        : 'The Student Affairs helpdesk can direct you to the right office.';

  const contactSentence =
    preferredContact === 'PHONE'
      ? 'Since you prefer phone contact, calling during office hours will get the fastest response.'
      : preferredContact === 'IN_PERSON'
        ? 'Since you prefer in-person contact, visiting during office hours is recommended — bring your student card.'
        : 'Since you prefer email contact, include your student number and a short description in your first message.';

  const nextSteps: string[] = [];
  if (classification.emergencyFlagged) {
    const contacts = getEmergencyMessage().contacts;
    const first = contacts[0];
    nextSteps.push(
      first
        ? `Before anything else, reach a person who can help right now: ${first.name} — ${first.detail}.`
        : 'Before anything else, contact your local emergency services or a trusted person near you.',
    );
  }
  const first = top[0];
  if (first) {
    nextSteps.push(
      preferredContact === 'PHONE'
        ? `Call ${first.name} on ${first.phone} (${first.hours}).`
        : preferredContact === 'IN_PERSON'
          ? `Visit ${first.name} at ${first.location} (${first.hours}).`
          : `Email ${first.name} at ${first.contactEmail} with your student number.`,
    );
  }
  const second = top[1];
  if (second) {
    nextSteps.push(
      `If you need further help, contact ${second.name} on ${second.phone}.`,
    );
  }
  nextSteps.push(
    'Keep a note of who you spoke to and when, in case you need to follow up.',
  );

  return {
    summary: `${lead} ${serviceSentence} ${contactSentence}`,
    nextSteps,
    services: top.map((service, index) => ({
      serviceId: service.id,
      reason: `Matched because your concern was classified under ${CATEGORY_LABELS[service.category]}, which this service directly handles.`,
      rank: index + 1,
    })),
  };
}
