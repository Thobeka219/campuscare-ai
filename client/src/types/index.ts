export type Category =
  | 'ACADEMIC'
  | 'FINANCIAL'
  | 'MENTAL_WELLNESS'
  | 'DISABILITY'
  | 'ACCOMMODATION'
  | 'FOOD_INSECURITY'
  | 'CAREER_WIL'
  | 'REGISTRATION'
  | 'TECH_LMS'
  | 'SAFETY_HARASSMENT'
  | 'OTHER';

export type Urgency = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type RequestStatus = 'COMPLETED' | 'NEEDS_REVIEW' | 'REVIEWED';

export type ContactMethod = 'EMAIL' | 'PHONE' | 'IN_PERSON';

export type Role = 'STUDENT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  studentNumber: string;
  campus: string;
  programme: string;
  phone: string | null;
  role: Role;
}

export interface SupportService {
  id: string;
  name: string;
  category: Category;
  description: string;
  contactEmail: string;
  phone: string;
  location: string;
  url?: string;
  hours: string;
  isActive: boolean;
}

export interface ServiceInput {
  name: string;
  category: Category;
  description: string;
  contactEmail: string;
  phone: string;
  location: string;
  url?: string;
  hours: string;
  isActive: boolean;
}

export interface RecommendedService {
  service: SupportService;
  reason: string;
  rank: number;
}

export interface Recommendation {
  id: string;
  requestId: string;
  summary: string;
  nextSteps: string[];
  services: RecommendedService[];
  documentsNeeded?: string[];
  appointmentGuidance?: string;
  escalationMessage?: string;
  disclaimer?: string;
  /** 'ai-v1' or 'deterministic-v1' (AI unavailable / invalid output). */
  source?: string;
  createdAt: string;
}

export interface Feedback {
  rating: number;
  wasHelpful: boolean;
  comment?: string;
  createdAt: string;
}

export interface ConcernRequest {
  id: string;
  userId?: string;
  studentName: string;
  studentNumber: string;
  campus: string;
  programme: string;
  concernText: string;
  selectedCategory?: Category;
  studentUrgency: Urgency;
  preferredContact: ContactMethod;
  categories: Category[];
  urgency: Urgency;
  emergencyFlagged: boolean;
  status: RequestStatus;
  createdAt: string;
  feedback?: Feedback;
  /** Follow-up contact details — present only on owner/admin reads. */
  studentEmail?: string;
  studentPhone?: string;
  availabilityNote?: string;
}

export interface SubmissionResult {
  request: ConcernRequest;
  recommendation: Recommendation;
}

export interface ServiceFilters {
  category?: Category;
  search?: string;
}

export interface AdminRequestFilters {
  status?: RequestStatus;
  urgency?: Urgency;
}

export interface CategoryCount {
  category: Category;
  count: number;
}

export interface UrgencyCount {
  urgency: Urgency;
  count: number;
}

export interface AdminStats {
  totalRequests: number;
  needsReview: number;
  flaggedEmergencies: number;
  averageRating: number | null;
  feedbackCount: number;
  byCategory: CategoryCount[];
  byUrgency: UrgencyCount[];
}
