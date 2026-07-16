import type {
  Category,
  ConcernRequest,
  Recommendation,
  RecommendedService,
  SupportService,
  Urgency,
} from '../types';
import { CATEGORY_META } from '../lib/constants';
import { uid } from './api';

/**
 * Mock version of the backend AI pipeline:
 * deterministic emergency keyword check → classification → grounded
 * recommendation built only from retrieved services.
 * The real backend replaces the classification and summary generation
 * with OpenAI calls; the emergency check stays deterministic.
 */

const EMERGENCY_PATTERNS: RegExp[] = [
  /suicid/i,
  /kill (myself|me)/i,
  /end (my|it all|everything)/i,
  /self[- ]?harm/i,
  /hurt (myself|me)/i,
  /don'?t want to (live|be here|wake up)/i,
  /no reason to live/i,
  /overdose/i,
  /assault/i,
  /raped?\b/i,
  /being (stalked|followed|threatened)/i,
  /in danger/i,
  /someone is going to hurt/i,
  /abus(e|ed|ing)/i,
];

const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  ACADEMIC: [
    'fail',
    'failing',
    'exam',
    'test',
    'study',
    'tutor',
    'assignment',
    'marks',
    'grades',
    'module',
    'lecture',
  ],
  FINANCIAL: [
    'nsfas',
    'money',
    'fees',
    'bursary',
    'funding',
    'allowance',
    'afford',
    'debt',
    'payment',
  ],
  MENTAL_WELLNESS: [
    'anxious',
    'anxiety',
    'depress',
    'stress',
    'overwhelm',
    'lonely',
    'panic',
    'counsell',
    'therapy',
    'sad',
    'hopeless',
    'cry',
  ],
  DISABILITY: [
    'disability',
    'wheelchair',
    'accessible',
    'concession',
    'extra time',
    'screen reader',
    'hearing',
    'visually',
  ],
  ACCOMMODATION: [
    'residence',
    'res ',
    'housing',
    'accommodation',
    'landlord',
    'lease',
    'evict',
    'room',
    'homeless',
  ],
  FOOD_INSECURITY: [
    'food',
    'hungry',
    'hunger',
    'meal',
    'eat',
    'groceries',
    'skipping meals',
  ],
  CAREER_WIL: [
    'career',
    'cv',
    'internship',
    'job',
    'placement',
    'work-integrated',
    'workplace learning',
    'interview',
    'graduate',
  ],
  REGISTRATION: [
    'register',
    'registration',
    'enrol',
    'timetable',
    'module change',
    'add module',
    'cancel module',
    'curriculum',
  ],
  TECH_LMS: [
    'lms',
    'moodle',
    'blackboard',
    'wifi',
    'wi-fi',
    'password',
    'laptop',
    'login',
    'log in',
    'online platform',
    'email account',
    'portal',
  ],
  SAFETY_HARASSMENT: [
    'harass',
    'unsafe',
    'safety',
    'threat',
    'stalk',
    'violence',
    'discriminat',
    'bully',
    'security',
  ],
  OTHER: [],
};

export function checkEmergency(text: string): boolean {
  return EMERGENCY_PATTERNS.some((pattern) => pattern.test(text));
}

export function classifyCategories(
  text: string,
  selectedCategory?: Category,
): Category[] {
  const lower = text.toLowerCase();
  const scored = (Object.keys(CATEGORY_KEYWORDS) as Category[])
    .map((category) => ({
      category,
      score: CATEGORY_KEYWORDS[category].filter((kw) =>
        lower.includes(kw),
      ).length,
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((entry) => entry.category);

  const categories = new Set<Category>(scored);
  if (selectedCategory) {
    categories.add(selectedCategory);
  }
  if (categories.size === 0) {
    categories.add('OTHER');
  }
  return [...categories].slice(0, 3);
}

export function classifyUrgency(
  text: string,
  studentUrgency: Urgency,
  emergency: boolean,
): Urgency {
  if (emergency) return 'CRITICAL';
  const lower = text.toLowerCase();
  const urgentSignals = [
    'urgent',
    'immediately',
    'today',
    'tomorrow',
    'deadline',
    'evict',
    'skipping meals',
    'cannot afford',
    'no food',
  ];
  const signalled = urgentSignals.some((s) => lower.includes(s));
  const order: Urgency[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  const studentIndex = order.indexOf(studentUrgency);
  const signalIndex = signalled ? order.indexOf('HIGH') : order.indexOf('LOW');
  return order[Math.max(studentIndex, signalIndex)];
}

function summaryFor(request: ConcernRequest, services: SupportService[]): string {
  const categoryLabels = request.categories
    .map((c) => CATEGORY_META[c].label.toLowerCase())
    .join(' and ');
  const lead = request.emergencyFlagged
    ? 'Your message suggests you may be in immediate distress or danger. Please use the emergency contacts above first — a person can help you right now. The services below can provide ongoing support once you are safe.'
    : `Based on your description, your concern relates to ${categoryLabels}.`;
  const names = services.slice(0, 2).map((s) => s.name);
  const serviceSentence =
    names.length > 1
      ? `${names[0]} is the best starting point, and ${names[1]} can provide additional support.`
      : `${names[0]} is the best starting point for this concern.`;
  const contact =
    request.preferredContact === 'PHONE'
      ? 'Since you prefer phone contact, calling during office hours will get the fastest response.'
      : request.preferredContact === 'IN_PERSON'
        ? 'Since you prefer in-person contact, visiting during office hours is recommended — bring your student card.'
        : 'Since you prefer email contact, include your student number and a short description in your first message.';
  return `${lead} ${serviceSentence} ${contact}`;
}

function nextStepsFor(request: ConcernRequest, services: SupportService[]): string[] {
  const steps: string[] = [];
  if (request.emergencyFlagged) {
    steps.push(
      'If you are in immediate danger, call Campus Protection Services (0800 111 222) or 10111 now.',
    );
  }
  const first = services[0];
  if (first) {
    steps.push(
      request.preferredContact === 'PHONE'
        ? `Call ${first.name} on ${first.phone} (${first.hours}).`
        : request.preferredContact === 'IN_PERSON'
          ? `Visit ${first.name} at ${first.location} (${first.hours}).`
          : `Email ${first.name} at ${first.contactEmail} with your student number.`,
    );
  }
  const second = services[1];
  if (second) {
    steps.push(
      `If you need further help, contact ${second.name} on ${second.phone}.`,
    );
  }
  steps.push(
    'Keep a note of who you spoke to and when, in case you need to follow up.',
  );
  return steps;
}

function reasonFor(service: SupportService): string {
  const label = CATEGORY_META[service.category].label.toLowerCase();
  return `Matched because your concern was classified under ${label}, which this service directly handles.`;
}

export function buildRecommendation(
  request: ConcernRequest,
  retrievedServices: SupportService[],
): Recommendation {
  const ranked: RecommendedService[] = retrievedServices
    .slice(0, 3)
    .map((service, index) => ({
      service,
      reason: reasonFor(service),
      rank: index + 1,
    }));

  return {
    id: uid('rec'),
    requestId: request.id,
    summary: summaryFor(request, retrievedServices),
    nextSteps: nextStepsFor(request, retrievedServices),
    services: ranked,
    createdAt: new Date().toISOString(),
  };
}
