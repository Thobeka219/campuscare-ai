import type {
  ConcernRequest,
  Recommendation,
  SupportService,
} from '../types';
import { clone } from './api';
import {
  INITIAL_RECOMMENDATIONS,
  INITIAL_REQUESTS,
  INITIAL_SERVICES,
} from './mockData';

/**
 * In-memory data store backing the mock API.
 * Mutated only through the service modules, mirroring how the real
 * backend will own all persistence.
 */
export const store: {
  services: SupportService[];
  requests: ConcernRequest[];
  recommendations: Recommendation[];
} = {
  services: clone(INITIAL_SERVICES),
  requests: clone(INITIAL_REQUESTS),
  recommendations: clone(INITIAL_RECOMMENDATIONS),
};
