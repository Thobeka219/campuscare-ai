import type {
  Category,
  ConcernRequest,
  ContactMethod,
  Feedback,
  Recommendation,
  RequestStatus,
  SupportService,
  Urgency,
} from '../types';

/**
 * Backend DTO shapes (Prisma rows serialised by the API) and their
 * mappers into the frontend domain types. Keeping the translation here
 * means pages and components never depend on wire formats.
 */

export interface ApiSupportService {
  id: string;
  name: string;
  category: Category;
  description: string;
  contactEmail: string;
  phone: string;
  location: string;
  url: string | null;
  hours: string;
  isActive: boolean;
}

export interface ApiRecommendationService {
  serviceId: string;
  reason: string;
  rank: number;
  service: ApiSupportService;
}

export interface ApiRecommendation {
  id: string;
  requestId: string;
  summary: string;
  nextSteps: string[];
  documentsNeeded?: string[];
  appointmentGuidance?: string | null;
  escalationMessage?: string | null;
  disclaimer?: string | null;
  source?: string;
  createdAt: string;
  services: ApiRecommendationService[];
}

export interface ApiUser {
  id: string;
  studentNumber: string;
  name: string;
  campus: string;
  programme: string;
  email?: string;
  phone?: string | null;
}

export interface ApiFeedback {
  rating: number;
  wasHelpful: boolean;
  comment: string | null;
  createdAt: string;
}

export interface ApiSupportRequest {
  id: string;
  user?: ApiUser;
  concernText: string;
  selectedCategory: Category | null;
  studentUrgency: Urgency;
  preferredContact: ContactMethod;
  categories: Category[];
  urgency: Urgency;
  availabilityNote?: string | null;
  emergencyFlagged: boolean;
  status: RequestStatus;
  createdAt: string;
  recommendation?: ApiRecommendation | null;
  feedback?: ApiFeedback | null;
}

export function mapService(dto: ApiSupportService): SupportService {
  return {
    id: dto.id,
    name: dto.name,
    category: dto.category,
    description: dto.description,
    contactEmail: dto.contactEmail,
    phone: dto.phone,
    location: dto.location,
    url: dto.url ?? undefined,
    hours: dto.hours,
    isActive: dto.isActive,
  };
}

export function mapFeedback(dto: ApiFeedback): Feedback {
  return {
    rating: dto.rating,
    wasHelpful: dto.wasHelpful,
    comment: dto.comment ?? undefined,
    createdAt: dto.createdAt,
  };
}

export function mapRecommendation(dto: ApiRecommendation): Recommendation {
  return {
    id: dto.id,
    requestId: dto.requestId,
    summary: dto.summary,
    nextSteps: dto.nextSteps,
    documentsNeeded: dto.documentsNeeded ?? [],
    appointmentGuidance: dto.appointmentGuidance ?? undefined,
    escalationMessage: dto.escalationMessage ?? undefined,
    disclaimer: dto.disclaimer ?? undefined,
    source: dto.source,
    createdAt: dto.createdAt,
    services: [...dto.services]
      .sort((a, b) => a.rank - b.rank)
      .map((entry) => ({
        service: mapService(entry.service),
        reason: entry.reason,
        rank: entry.rank,
      })),
  };
}

export function mapRequest(dto: ApiSupportRequest): ConcernRequest {
  return {
    id: dto.id,
    userId: dto.user?.id,
    studentName: dto.user?.name ?? '',
    studentNumber: dto.user?.studentNumber ?? '',
    campus: dto.user?.campus ?? '',
    programme: dto.user?.programme ?? '',
    concernText: dto.concernText,
    selectedCategory: dto.selectedCategory ?? undefined,
    studentUrgency: dto.studentUrgency,
    preferredContact: dto.preferredContact,
    categories: dto.categories,
    urgency: dto.urgency,
    emergencyFlagged: dto.emergencyFlagged,
    status: dto.status,
    createdAt: dto.createdAt,
    feedback: dto.feedback ? mapFeedback(dto.feedback) : undefined,
    studentEmail: dto.user?.email ?? undefined,
    studentPhone: dto.user?.phone ?? undefined,
    availabilityNote: dto.availabilityNote ?? undefined,
  };
}
