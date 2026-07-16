import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AdminRequestFilters, ServiceInput } from '../types';
import {
  createService,
  deactivateService,
  getAdminRequests,
  getAdminStats,
  getAllServices,
  markRequestReviewed,
  updateService,
} from '../services/adminService';

export function useAdminStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: getAdminStats,
  });
}

export function useAdminRequests(filters: AdminRequestFilters = {}) {
  return useQuery({
    queryKey: ['admin', 'requests', filters],
    queryFn: () => getAdminRequests(filters),
  });
}

export function useMarkReviewed() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (requestId: string) => markRequestReviewed(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
  });
}

export function useAllServices() {
  return useQuery({
    queryKey: ['admin', 'services'],
    queryFn: getAllServices,
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ServiceInput) => createService(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'services'] });
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ServiceInput }) =>
      updateService(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'services'] });
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });
}

export function useDeactivateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deactivateService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'services'] });
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });
}
