import { useQuery } from '@tanstack/react-query';
import type { ServiceFilters } from '../types';
import { getService, getServices } from '../services/supportServiceService';

export function useServices(filters: ServiceFilters = {}) {
  return useQuery({
    queryKey: ['services', filters],
    queryFn: () => getServices(filters),
  });
}

export function useService(id: string | undefined) {
  return useQuery({
    queryKey: ['service', id],
    queryFn: () => getService(id as string),
    enabled: Boolean(id),
  });
}
